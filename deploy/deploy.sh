#!/bin/bash

# Deploy script for MVP Template
# Usage: ./deploy.sh

set -e

# Configuration
SERVER_USER="root"
SERVER_HOST="your-server-ip"
SERVER_PATH="/var/www/mvp-template"
APP_NAME="mvp-template"

echo "🚀 Starting deployment for $APP_NAME..."

# Build the project locally
echo "📦 Building project..."
pnpm install
pnpm build

# Create deployment archive
echo "📦 Creating deployment archive..."
tar -czf deploy.tar.gz \
  .next \
  public \
  package.json \
  pnpm-lock.yaml \
  next.config.ts

# Upload to server
echo "📤 Uploading to server..."
scp deploy.tar.gz $SERVER_USER@$SERVER_HOST:/tmp/

# Execute deployment on server
echo "🔧 Deploying on server..."
ssh $SERVER_USER@$SERVER_HOST << 'ENDSSH'
  set -e
  
  # Create directory if it doesn't exist
  mkdir -p /var/www/mvp-template
  cd /var/www/mvp-template
  
  # Backup current deployment
  if [ -d ".next" ]; then
    echo "📦 Backing up current deployment..."
    tar -czf backup-$(date +%Y%m%d-%H%M%S).tar.gz .next public package.json
  fi
  
  # Extract new deployment
  echo "📦 Extracting new deployment..."
  tar -xzf /tmp/deploy.tar.gz
  
  # Install dependencies
  echo "📦 Installing dependencies..."
  pnpm install --production
  
  # Set permissions
  chown -R www-data:www-data /var/www/mvp-template
  
  # Restart service
  echo "🔄 Restarting service..."
  systemctl restart mvp-template
  
  # Check if service is running
  sleep 5
  if systemctl is-active --quiet mvp-template; then
    echo "✅ Service is running!"
  else
    echo "❌ Service failed to start!"
    systemctl status mvp-template
    exit 1
  fi
  
  # Clean up
  rm /tmp/deploy.tar.gz
  
  echo "✅ Deployment completed successfully!"
ENDSSH

# Clean up local files
rm deploy.tar.gz

echo "✅ Deployment finished!"