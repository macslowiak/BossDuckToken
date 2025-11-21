# Build and Push Docker Image Script
# Builds the Docker image locally and pushes it to Google Container Registry

$ErrorActionPreference = "Continue"

Write-Host "Building and pushing Docker image..." -ForegroundColor Yellow

# Check if Docker is installed
try {
    $null = docker --version 2>&1
} catch {
    Write-Host "Docker is not installed. Please install Docker Desktop first." -ForegroundColor Red
    Write-Host "Visit: https://www.docker.com/products/docker-desktop"
    exit 1
}

# Check if gcloud is installed
try {
    $null = gcloud --version 2>&1
} catch {
    Write-Host "gcloud CLI is not installed. Please install it first." -ForegroundColor Red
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

Write-Host "Using project: $PROJECT_ID" -ForegroundColor Green

# Enable required APIs if not already enabled
Write-Host "Checking required APIs..." -ForegroundColor Yellow
gcloud services enable containerregistry.googleapis.com --project=$PROJECT_ID 2>$null | Out-Null
Write-Host "APIs enabled" -ForegroundColor Green

# Get the project root directory (two levels up from this script)
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectRoot = Split-Path -Parent (Split-Path -Parent $ScriptDir)

# Change to project root directory
Push-Location $ProjectRoot

try {
    $IMAGE_TAG = "gcr.io/$PROJECT_ID/token-meme:latest"
    $BUILD_SUCCESS = $true
    
    # Authenticate Docker with GCR
    Write-Host ""
    Write-Host "Authenticating Docker with Google Container Registry..." -ForegroundColor Yellow
    gcloud auth configure-docker gcr.io --quiet
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Docker authentication failed." -ForegroundColor Red
        $BUILD_SUCCESS = $false
    }
    
    # Build Docker image locally
    if ($BUILD_SUCCESS) {
        Write-Host ""
        Write-Host "Building Docker image locally..." -ForegroundColor Yellow
        docker build -t $IMAGE_TAG .
        
        if ($LASTEXITCODE -ne 0) {
            Write-Host "Docker build failed." -ForegroundColor Red
            $BUILD_SUCCESS = $false
        }
    }
    
    # Delete old images (keep only latest)
    if ($BUILD_SUCCESS) {
        Write-Host ""
        Write-Host "Cleaning up old images (keeping only latest)..." -ForegroundColor Yellow
        
        # Get all images, then filter out those with "latest" tag
        $allImages = gcloud container images list-tags "gcr.io/$PROJECT_ID/token-meme" `
            --project=$PROJECT_ID `
            --format="json" `
            2>$null | ConvertFrom-Json
        
        if ($allImages) {
            $deletedCount = 0
            foreach ($image in $allImages) {
                # Delete if image doesn't have "latest" tag (includes untagged old images)
                $hasLatestTag = $image.tags -contains "latest"
                if (-not $hasLatestTag) {
                    $digest = $image.digest
                    if ($digest) {
                        Write-Host "Deleting old image: $digest" -ForegroundColor Gray
                        gcloud container images delete "gcr.io/$PROJECT_ID/token-meme@$digest" `
                            --quiet `
                            --project=$PROJECT_ID `
                            2>$null | Out-Null
                        $deletedCount++
                    }
                }
            }
            if ($deletedCount -gt 0) {
                Write-Host "Deleted $deletedCount old image(s)" -ForegroundColor Green
            } else {
                Write-Host "No old images to clean up" -ForegroundColor Gray
            }
        }
    }
    
    # Push image to GCR
    if ($BUILD_SUCCESS) {
        Write-Host ""
        Write-Host "Pushing image to Google Container Registry..." -ForegroundColor Yellow
        docker push $IMAGE_TAG
        
        if ($LASTEXITCODE -ne 0) {
            Write-Host "Docker push failed." -ForegroundColor Red
            $BUILD_SUCCESS = $false
        }
    }
    
    if ($BUILD_SUCCESS) {
        Write-Host ""
        Write-Host "Image built and pushed successfully!" -ForegroundColor Green
        Write-Host "Image location: $IMAGE_TAG" -ForegroundColor Cyan
    } else {
        Write-Host ""
        Write-Host "Build failed. Please check the error messages above." -ForegroundColor Red
        exit 1
    }
} finally {
    # Return to original directory
    Pop-Location
}
