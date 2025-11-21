# Google Cloud Production Deployment

This directory contains all files and scripts for deploying the Token Meme application to Google Cloud Platform.

## Architecture

- **Compute Engine VM**: Virtual machine running the Next.js application in Docker
- **Cloud SQL**: Managed PostgreSQL 17 database
- **Container Registry**: Docker image storage

## Prerequisites

1. **Google Cloud Account** - Sign up at https://cloud.google.com
2. **gcloud CLI** - Install from https://cloud.google.com/sdk/docs/install
3. **Project with billing enabled**

## Quick Deployment

### Option 1: Automated Script (Recommended)

**PowerShell:**
```powershell
cd deployment/gcp
.\deploy.ps1
```

The script will:
- Enable required Google Cloud APIs
- Create Cloud SQL PostgreSQL 17 instance (if needed)
- Build and push Docker image
- Create/update Compute Engine VM
- Configure Docker container with environment variables
- Set up firewall rules
- Connect to Cloud SQL database

### Option 2: Manual Step-by-Step

## Step 1: Set Up Google Cloud Project

```powershell
# Set your project ID
$env:PROJECT_ID = "your-project-id"
gcloud config set project $env:PROJECT_ID

# Enable required APIs
gcloud services enable compute.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable sqladmin.googleapis.com
gcloud services enable containerregistry.googleapis.com
```

## Step 2: Create Cloud SQL PostgreSQL Instance

```powershell
# Create PostgreSQL 17 instance
gcloud sql instances create token-meme-db `
    --database-version=POSTGRES_17 `
    --tier=db-f1-micro `
    --region=us-central1 `
    --root-password=YOUR_SECURE_PASSWORD

# Create database
gcloud sql databases create token_meme `
    --instance=token-meme-db

# Get connection name
gcloud sql instances describe token-meme-db `
    --format="value(connectionName)"
```

**Note:** Save the connection name (format: `PROJECT:REGION:INSTANCE`)

## Step 3: Database Schema (Automatic)

**No manual setup required!** The database schema will be automatically migrated on first app startup using versioned migration files. The migration system will:

- Read migration files from `migrations/` directory in version order
- Create the `schema_migrations` table to track applied migrations
- Apply migrations automatically based on version
- Track changes using MD5 checksums to avoid duplicate migrations
- Re-apply migrations if the migration file changes

The migration runs automatically when the app starts via the Next.js instrumentation hook. **Migrations cannot be triggered from the UI** - they only run on server startup.

## Step 4: Build and Push Docker Image

**Option 1: Using the build script (Recommended)**
```powershell
cd deployment/gcp
.\build-and-push.ps1
```

The script builds the Docker image **locally on your machine** (faster than cloud builds) and then pushes it to Google Container Registry.

**Prerequisites:**
- Docker Desktop must be installed and running
- gcloud CLI must be installed

**Option 2: Manual commands**
```powershell
# From project root
# Authenticate with GCR
gcloud auth configure-docker gcr.io

# Build locally
docker build -t gcr.io/$env:PROJECT_ID/token-meme:latest .

# Push to GCR
docker push gcr.io/$env:PROJECT_ID/token-meme:latest
```

## Step 5: Create Compute Engine VM

```powershell
# Get Cloud SQL IP
$CLOUDSQL_IP = gcloud sql instances describe token-meme-db --format="value(ipAddresses[0].ipAddress)"

# Create VM with Docker
gcloud compute instances create token-meme-vm `
    --zone=us-central1-a `
    --machine-type=e2-medium `
    --image-family=cos-stable `
    --image-project=cos-cloud `
    --boot-disk-size=20GB `
    --tags=http-server
```

## Step 6: Configure and Deploy Application

After building and pushing the Docker image, you need to configure the application with secrets (environment variables) and set up the systemd service on the VM.

### Step 6a: Install Docker on VM

```powershell
# SSH to VM
gcloud compute ssh token-meme-vm --zone=us-central1-a
```

On the VM, install Docker:

```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install gcloud auth helper for Container Registry
gcloud auth configure-docker gcr.io --quiet

# Pull the Docker image
docker pull gcr.io/YOUR_PROJECT_ID/token-meme:latest
```

### Step 6b: Configure Secrets (Environment Variables)

You need to set up the following secrets as environment variables. Get your values ready:

1. **Database connection**: Get Cloud SQL IP and password
   ```powershell
   # From your local machine (in a new terminal)
   $CLOUDSQL_IP = gcloud sql instances describe token-meme-db --format="value(ipAddresses[0].ipAddress)"
   # You'll need the database password you set when creating the instance
   ```

2. **Solana RPC endpoint**: Your RPC provider URL (e.g., `https://lb.drpc.live/solana/YOUR_API_KEY`)

3. **Solana network**: `mainnet-beta` or `devnet`

4. **Admin wallet address**: Your Solana wallet address

### Step 6c: Create Systemd Service with Secrets

On the VM, create the systemd service file with your secrets:

```bash
sudo nano /etc/systemd/system/token-meme.service
```

Add the following content (replace the placeholder values with your actual secrets):

```ini
[Unit]
Description=Token Meme Application
After=docker.service
Requires=docker.service

[Service]
Type=simple
Restart=always
ExecStart=/usr/bin/docker run --rm -p 3000:3000 \
  -e DATABASE_URL='postgresql://postgres:YOUR_DB_PASSWORD@CLOUDSQL_IP:5432/token_meme' \
  -e SOLANA_RPC_ENDPOINT='https://lb.drpc.live/solana/YOUR_API_KEY' \
  -e NEXT_PUBLIC_SOLANA_NETWORK='mainnet-beta' \
  -e ADMIN_WALLET_ADDRESS='YOUR_WALLET_ADDRESS' \
  gcr.io/YOUR_PROJECT_ID/token-meme:latest

[Install]
WantedBy=multi-user.target
```

**Important:** Replace:
- `YOUR_DB_PASSWORD` - The password you set when creating the Cloud SQL instance
- `CLOUDSQL_IP` - The IP address from Step 6b
- `YOUR_API_KEY` - Your Solana RPC provider API key
- `YOUR_WALLET_ADDRESS` - Your Solana wallet address
- `YOUR_PROJECT_ID` - Your Google Cloud project ID

### Step 6d: Enable and Start the Service

```bash
# Reload systemd to recognize the new service
sudo systemctl daemon-reload

# Enable the service to start on boot
sudo systemctl enable token-meme

# Start the service
sudo systemctl start token-meme

# Check the status
sudo systemctl status token-meme

# View logs if needed
sudo journalctl -u token-meme -f
```

**Note:** Secrets are stored in the systemd service file on the VM. When you update the Docker image using `build-and-push.ps1`, you only need to restart the service - the secrets remain unchanged:

```powershell
# After running build-and-push.ps1, restart the service
gcloud compute ssh token-meme-vm --zone=us-central1-a --command="sudo systemctl restart token-meme"
```

## Step 7: Get Your VM IP

```powershell
# Get VM external IP
gcloud compute instances describe token-meme-vm `
    --zone=us-central1-a `
    --format="value(networkInterfaces[0].accessConfigs[0].natIP)"
```

The application will be available at `http://[VM_IP]:3000`

## Environment Variables

The deployment uses environment variables passed to the Docker container. Required values:

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string to Cloud SQL | `postgresql://user:pass@CLOUDSQL_IP:5432/token_meme` |
| `SOLANA_RPC_ENDPOINT` | Solana RPC endpoint URL | Your RPC provider endpoint URL |
| `NEXT_PUBLIC_SOLANA_NETWORK` | Solana network | `mainnet-beta` or `devnet` |
| `ADMIN_WALLET_ADDRESS` | Admin wallet address | Your Solana wallet address |

Note: Token mint address is configured via the admin panel and stored in the database, not via environment variables.

## Database Connection

The app connects to Cloud SQL PostgreSQL using the public IP address:
```
postgresql://postgres:PASSWORD@CLOUDSQL_IP:5432/token_meme
```

**Security Note:** For production, consider using Cloud SQL Proxy or private IP for better security.

## Updating the Deployment

To update your deployment after making code changes:

### Option 1: Update Docker Image Only (Recommended)

When you only need to update the application code (not secrets):

```powershell
# Build and push new image
cd deployment/gcp
.\build-and-push.ps1

# Restart the VM service to pull and use the new image
# Note: Secrets remain unchanged - they're stored in the systemd service file
gcloud compute ssh token-meme-vm --zone=us-central1-a --command="sudo systemctl restart token-meme"
```

**Important:** Secrets are stored in the systemd service file on the VM, not in the Docker image. When you update the image, the secrets remain the same - you only need to restart the service.

### Option 2: Update Secrets

If you need to change secrets (database password, RPC endpoint, etc.):

```powershell
# SSH to VM
gcloud compute ssh token-meme-vm --zone=us-central1-a

# Edit the service file
sudo nano /etc/systemd/system/token-meme.service

# Update the environment variables in the ExecStart line, then:
sudo systemctl daemon-reload
sudo systemctl restart token-meme
```

### Option 3: Full Redeployment

To rebuild everything and update configuration:

```powershell
cd deployment/gcp
.\deploy.ps1
```

This will rebuild the image, update the VM configuration, and prompt for all secrets again.

## Troubleshooting

### Database Connection Issues

1. **Check Cloud SQL instance is running:**
   ```powershell
   gcloud sql instances describe token-meme-db
   ```

2. **Check VM and application:**
   ```powershell
   # View VM serial console logs
   gcloud compute instances get-serial-port-output token-meme-vm --zone=us-central1-a
   
   # SSH to VM and check service
   gcloud compute ssh token-meme-vm --zone=us-central1-a --command="sudo systemctl status token-meme"
   ```

3. **Test database connection from VM:**
   ```powershell
   gcloud compute ssh token-meme-vm --zone=us-central1-a --command="docker exec -it \$(docker ps -q) psql \$DATABASE_URL -c 'SELECT 1;'"
   ```

### Build Issues

1. **Check build logs:**
   ```powershell
   gcloud builds list --limit=5
   gcloud builds log [BUILD_ID]
   ```

2. **Test Docker build locally:**
   ```powershell
   docker build -t token-meme .
   docker run -p 3000:3000 --env-file .env token-meme
   ```

## Cost Estimation

- **Compute Engine VM (e2-medium):** ~$25-30/month
- **Cloud SQL (db-f1-micro):** ~$7-10/month
- **Container Registry:** ~$0.026 per GB/month storage
- **Network egress:** ~$0.12 per GB (first 10GB free)

Total estimated cost: **~$35-45/month** for low to medium traffic

**Cost Optimization Tips:**
- Use smaller machine types: `e2-small` or `e2-micro` (saves ~50%)
- Use preemptible VMs: `--preemptible` flag (saves ~80% but VM can be terminated)
- Stop VM when not in use: `gcloud compute instances stop token-meme-vm --zone=us-central1-a`

## Security Best Practices

1. **Use Secret Manager for sensitive data:**
   ```powershell
   # Store database password
   echo -n "your-password" | gcloud secrets create db-password --data-file=-
   ```

2. **Use Cloud SQL Private IP:**
   ```powershell
   # Enable private IP for Cloud SQL
   gcloud sql instances patch token-meme-db --network=default --no-assign-ip
   ```

3. **Restrict firewall rules:**
   ```powershell
   # Only allow specific IPs
   gcloud compute firewall-rules update allow-token-meme-http --source-ranges=YOUR_IP/32
   ```

4. **Set up Cloud Armor** for DDoS protection (optional)

5. **Use IAM for VM access:**
   ```powershell
   # Grant minimal permissions
   gcloud projects add-iam-policy-binding $env:PROJECT_ID --member=user:YOUR_EMAIL --role=roles/compute.instanceAdmin
   ```

## Monitoring

View logs and metrics:
```powershell
# View VM serial console logs
gcloud compute instances get-serial-port-output token-meme-vm --zone=us-central1-a

# SSH to VM and view application logs
gcloud compute ssh token-meme-vm --zone=us-central1-a --command="sudo journalctl -u token-meme -f"

# View Docker logs
gcloud compute ssh token-meme-vm --zone=us-central1-a --command="sudo docker logs \$(sudo docker ps -q)"

# View VM status
gcloud compute instances describe token-meme-vm --zone=us-central1-a

# View metrics in Console
# https://console.cloud.google.com/compute/instances
```

## Files in this Directory

- `deploy.ps1` - Full automated deployment script (PowerShell) - **Complete infrastructure and application deployment**
- `build-and-push.ps1` - Docker image build and push script (PowerShell) - **Build and push Docker image only**
