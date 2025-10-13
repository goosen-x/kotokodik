#!/bin/bash

# Setup script for Ubuntu 22.04 VDS
# Usage: ./setup-vds.sh

set -e

echo "🚀 Starting VDS setup for MVP Template..."

# Update system
echo "📦 Updating system packages..."
apt update && apt upgrade -y

# Install required packages
echo "📦 Installing required packages..."
apt install -y \
  nginx \
  certbot \
  python3-certbot-nginx \
  git \
  curl \
  build-essential \
  ufw

# Install Node.js 20
echo "📦 Installing Node.js 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Install pnpm
echo "📦 Installing pnpm..."
npm install -g pnpm@8

# Create application directory
echo "📂 Creating application directory..."
mkdir -p /var/www/mvp-template
chown -R www-data:www-data /var/www/mvp-template

# Setup firewall
echo "🔥 Configuring firewall..."
ufw allow 22/tcp    # SSH
ufw allow 80/tcp    # HTTP
ufw allow 443/tcp   # HTTPS
ufw --force enable

# Copy systemd service
echo "⚙️ Setting up systemd service..."
cp mvp-template.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable mvp-template

# Setup nginx
echo "🌐 Configuring nginx..."
cp nginx.conf /etc/nginx/sites-available/mvp-template
ln -sf /etc/nginx/sites-available/mvp-template /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# Test nginx configuration
nginx -t

echo "✅ VDS setup completed!"
echo ""
echo "Next steps:"
echo "1. Update nginx.conf with your domain name"
echo "2. Run certbot to obtain SSL certificate:"
echo "   certbot --nginx -d yourdomain.com -d www.yourdomain.com"
echo "3. Deploy your application using GitHub Actions or deploy.sh"
echo ""
echo "Don't forget to:"
echo "- Set up GitHub secrets for deployment"
echo "- Configure DNS records for your domain"
echo "- Update NEXT_PUBLIC_BASE_URL in your environment"