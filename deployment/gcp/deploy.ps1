# Google Cloud Deployment Script for Token Meme (PowerShell)
# Deploys to Compute Engine VM with Cloud SQL PostgreSQL 17

$ErrorActionPreference = "Stop"

Write-Host "🚀 Token Meme - Google Cloud VM Deployment" -ForegroundColor Green
Write-Host ""

# Check if gcloud is installed
try {
    $null = gcloud --version 2>&1
} catch {
    Write-Host "❌ gcloud CLI is not installed. Please install it first." -ForegroundColor Red
    Write-Host "Visit: https://cloud.google.com/sdk/docs/install"
    exit 1
}

# Get project ID
$PROJECT_ID = $env:GOOGLE_CLOUD_PROJECT
if (-not $PROJECT_ID) {
    $PROJECT_ID = gcloud config get-value project 2>$null
}
if (-not $PROJECT_ID) {
    $PROJECT_ID = Read-Host "Enter your Google Cloud Project ID"
    gcloud config set project $PROJECT_ID
}

Write-Host "✓ Using project: $PROJECT_ID" -ForegroundColor Green

# Set region/zone
$REGION = if ($env:REGION) { $env:REGION } else { "us-central1" }
$ZONE = if ($env:ZONE) { $env:ZONE } else { "us-central1-a" }
Write-Host "✓ Using region: $REGION, zone: $ZONE" -ForegroundColor Green

# Enable APIs
Write-Host "📦 Enabling required APIs..." -ForegroundColor Yellow
gcloud services enable compute.googleapis.com --project=$PROJECT_ID
gcloud services enable cloudbuild.googleapis.com --project=$PROJECT_ID
gcloud services enable sqladmin.googleapis.com --project=$PROJECT_ID
gcloud services enable containerregistry.googleapis.com --project=$PROJECT_ID
Write-Host "✓ APIs enabled" -ForegroundColor Green

# Check for Cloud SQL instance
Write-Host ""
Write-Host "🗄️  Cloud SQL PostgreSQL Setup" -ForegroundColor Yellow
$hasDb = Read-Host "Do you have a Cloud SQL PostgreSQL instance? (y/n)"

if ($hasDb -ne "y") {
    Write-Host "Creating Cloud SQL PostgreSQL 17 instance..." -ForegroundColor Yellow
    $INSTANCE_NAME = "token-meme-db"
    $DB_NAME = "token_meme"
    $DB_USER = "postgres"
    $securePassword = Read-Host "Enter database password" -AsSecureString
    $BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
    $DB_PASSWORD = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)
    
    gcloud sql instances create $INSTANCE_NAME `
        --database-version=POSTGRES_17 `
        --tier=db-f1-micro `
        --region=$REGION `
        --root-password=$DB_PASSWORD `
        --project=$PROJECT_ID
    
    gcloud sql databases create $DB_NAME `
        --instance=$INSTANCE_NAME `
        --project=$PROJECT_ID
    
    $CLOUDSQL_INSTANCE = "${PROJECT_ID}:${REGION}:${INSTANCE_NAME}"
    
    Write-Host "✓ Cloud SQL instance created" -ForegroundColor Green
} else {
    $CLOUDSQL_INSTANCE = Read-Host "Enter Cloud SQL instance connection name (format: PROJECT:REGION:INSTANCE)"
    $INSTANCE_NAME = $CLOUDSQL_INSTANCE.Split(':')[2]
    $DB_NAME = Read-Host "Enter database name"
    $DB_USER = Read-Host "Enter database user"
    $securePassword = Read-Host "Enter database password" -AsSecureString
    $BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
    $DB_PASSWORD = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)
}

# Get Cloud SQL IP address
$CLOUDSQL_IP = gcloud sql instances describe $INSTANCE_NAME --format="value(ipAddresses[0].ipAddress)" --project=$PROJECT_ID
$DATABASE_URL = "postgresql://$DB_USER`:$DB_PASSWORD@$CLOUDSQL_IP:5432/$DB_NAME"

# Get environment variables
Write-Host ""
Write-Host "⚙️  Environment Variables" -ForegroundColor Yellow
$SOLANA_RPC_ENDPOINT = Read-Host "Enter Solana RPC endpoint URL"
$SOLANA_NETWORK = Read-Host "Enter Solana network (devnet/mainnet-beta) [default: mainnet-beta]"
if (-not $SOLANA_NETWORK) { $SOLANA_NETWORK = "mainnet-beta" }

$ADMIN_WALLET = Read-Host "Enter admin wallet address"

# VM Configuration
Write-Host ""
Write-Host "🖥️  VM Configuration" -ForegroundColor Yellow
$VM_NAME = Read-Host "Enter VM name [default: token-meme-vm]"
if (-not $VM_NAME) { $VM_NAME = "token-meme-vm" }

$VM_MACHINE_TYPE = Read-Host "Enter machine type [default: e2-medium]"
if (-not $VM_MACHINE_TYPE) { $VM_MACHINE_TYPE = "e2-medium" }

# Build and push image
Write-Host ""
Write-Host "🏗️  Building and pushing Docker image..." -ForegroundColor Yellow
gcloud builds submit --tag "gcr.io/$PROJECT_ID/token-meme:latest" --project=$PROJECT_ID
Write-Host "✓ Image built and pushed" -ForegroundColor Green

# Check if VM exists
Write-Host ""
Write-Host "🖥️  Checking for existing VM..." -ForegroundColor Yellow
$vmExists = $false
try {
    gcloud compute instances describe $VM_NAME --zone=$ZONE --project=$PROJECT_ID 2>$null | Out-Null
    $vmExists = $true
    Write-Host "✓ VM $VM_NAME already exists" -ForegroundColor Green
} catch {
    Write-Host "Creating VM..." -ForegroundColor Yellow
    
    # Create startup script
    $startupScriptContent = @"
#!/bin/bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install gcloud auth helper
gcloud auth configure-docker gcr.io --quiet

# Pull and run container
docker pull gcr.io/$PROJECT_ID/token-meme:latest

# Create systemd service
cat > /etc/systemd/system/token-meme.service <<'EOFSERVICE'
[Unit]
Description=Token Meme Application
After=docker.service
Requires=docker.service

[Service]
Type=simple
Restart=always
ExecStart=/usr/bin/docker run --rm -p 3000:3000 \
  -e DATABASE_URL='$DATABASE_URL' \
  -e SOLANA_RPC_ENDPOINT='$SOLANA_RPC_ENDPOINT' \
  -e NEXT_PUBLIC_SOLANA_NETWORK='$SOLANA_NETWORK' \
  -e ADMIN_WALLET_ADDRESS='$ADMIN_WALLET' \
  gcr.io/$PROJECT_ID/token-meme:latest

[Install]
WantedBy=multi-user.target
EOFSERVICE

# Enable and start service
systemctl daemon-reload
systemctl enable token-meme
systemctl start token-meme
"@
    
    $startupScriptContent | Out-File -FilePath "startup-script.sh" -Encoding ASCII -NoNewline
    
    # Create VM with Docker pre-installed
    gcloud compute instances create $VM_NAME `
        --zone=$ZONE `
        --machine-type=$VM_MACHINE_TYPE `
        --image-family=cos-stable `
        --image-project=cos-cloud `
        --boot-disk-size=20GB `
        --boot-disk-type=pd-standard `
        --tags=http-server,https-server `
        --metadata-from-file=startup-script=startup-script.sh `
        --project=$PROJECT_ID
    
    Remove-Item -Path "startup-script.sh" -ErrorAction SilentlyContinue
    Write-Host "✓ VM created" -ForegroundColor Green
}

# If VM exists, update it with new configuration
if ($vmExists) {
    Write-Host "📤 Updating VM configuration..." -ForegroundColor Yellow
    
    # Create startup script
    $startupScriptContent = @"
#!/bin/bash
# Install Docker if not present
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
fi

# Install gcloud auth helper
gcloud auth configure-docker gcr.io --quiet

# Pull latest image
docker pull gcr.io/$PROJECT_ID/token-meme:latest

# Stop existing service
systemctl stop token-meme 2>/dev/null || true

# Create/update systemd service
cat > /etc/systemd/system/token-meme.service <<'EOFSERVICE'
[Unit]
Description=Token Meme Application
After=docker.service
Requires=docker.service

[Service]
Type=simple
Restart=always
ExecStart=/usr/bin/docker run --rm -p 3000:3000 \
  -e DATABASE_URL='$DATABASE_URL' \
  -e SOLANA_RPC_ENDPOINT='$SOLANA_RPC_ENDPOINT' \
  -e NEXT_PUBLIC_SOLANA_NETWORK='$SOLANA_NETWORK' \
  -e ADMIN_WALLET_ADDRESS='$ADMIN_WALLET' \
  gcr.io/$PROJECT_ID/token-meme:latest

[Install]
WantedBy=multi-user.target
EOFSERVICE

# Enable and start service
systemctl daemon-reload
systemctl enable token-meme
systemctl start token-meme
"@
    
    $startupScriptContent | Out-File -FilePath "startup-script.sh" -Encoding ASCII -NoNewline
    
    # Update VM metadata
    gcloud compute instances add-metadata $VM_NAME `
        --zone=$ZONE `
        --metadata-from-file=startup-script=startup-script.sh `
        --project=$PROJECT_ID
    
    # Restart VM to apply changes
    Write-Host "🔄 Restarting VM to apply configuration..." -ForegroundColor Yellow
    gcloud compute instances reset $VM_NAME --zone=$ZONE --project=$PROJECT_ID
    
    Remove-Item -Path "startup-script.sh" -ErrorAction SilentlyContinue
}

# Wait for VM to be ready
Write-Host "⏳ Waiting for VM to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 60

# Get VM external IP
$VM_IP = gcloud compute instances describe $VM_NAME --zone=$ZONE --format="value(networkInterfaces[0].accessConfigs[0].natIP)" --project=$PROJECT_ID

# Create firewall rule if it doesn't exist
Write-Host "🔥 Configuring firewall..." -ForegroundColor Yellow
try {
    gcloud compute firewall-rules describe allow-token-meme-http --project=$PROJECT_ID 2>$null | Out-Null
    Write-Host "✓ Firewall rule already exists" -ForegroundColor Green
} catch {
    gcloud compute firewall-rules create allow-token-meme-http `
        --allow tcp:3000 `
        --source-ranges 0.0.0.0/0 `
        --description "Allow HTTP traffic to Token Meme app" `
        --project=$PROJECT_ID
    Write-Host "✓ Firewall rule created" -ForegroundColor Green
}

Write-Host ""
Write-Host "✅ Deployment complete!" -ForegroundColor Green
Write-Host "🌐 Application URL: http://$VM_IP`:3000" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Next steps:" -ForegroundColor Yellow
Write-Host "1. The database schema will be automatically migrated on first app startup"
Write-Host "   No manual SQL execution needed - migrations run automatically with MD5 checksum verification"
Write-Host ""
Write-Host "2. Visit your app at: http://$VM_IP`:3000"
Write-Host "3. Connect your admin wallet to configure the token mint address"
Write-Host ""
Write-Host "📋 Useful commands:" -ForegroundColor Yellow
Write-Host "  View VM logs: gcloud compute instances get-serial-port-output $VM_NAME --zone=$ZONE"
Write-Host "  SSH to VM: gcloud compute ssh $VM_NAME --zone=$ZONE"
Write-Host "  Stop VM: gcloud compute instances stop $VM_NAME --zone=$ZONE"
Write-Host "  Start VM: gcloud compute instances start $VM_NAME --zone=$ZONE"
Write-Host "  View service status: gcloud compute ssh $VM_NAME --zone=$ZONE --command=`"sudo systemctl status token-meme`""
