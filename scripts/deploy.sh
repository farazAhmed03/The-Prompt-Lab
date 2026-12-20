#!/usr/bin/env bash
set -e

cd /home/ubuntu/The-Prompt-Lab

# Require a configured production .env without placeholder values
if [ ! -f .env ]; then
  echo "ERROR: Missing .env file. Create .env with strong production secrets before deploying." >&2
  exit 1
fi
if grep -q "CHANGE_ME_" .env; then
  echo "ERROR: .env still contains CHANGE_ME_ placeholders. Rotate all secrets before deploying." >&2
  exit 1
fi
chmod 600 .env

DOMAIN="devops-project-demo.study"

# Provision SSL certificate if not already issued
if [ ! -f /etc/letsencrypt/live/$DOMAIN/fullchain.pem ]; then
  echo "=== Provisioning SSL Certificate via Certbot ==="
  which certbot >/dev/null 2>&1 || (sudo apt-get update -y && sudo apt-get install -y certbot)
  docker compose stop frontend || true
  sudo certbot certonly --standalone -d $DOMAIN -d www.$DOMAIN --non-interactive --agree-tos -m admin@$DOMAIN
fi

# Restrict TLS private key permissions while preserving read access for nginx-unprivileged (UID/GID 101)
if [ -d /etc/letsencrypt/archive/$DOMAIN ]; then
  sudo chown -R root:101 /etc/letsencrypt/live /etc/letsencrypt/archive
  sudo chmod 0750 /etc/letsencrypt/live /etc/letsencrypt/archive /etc/letsencrypt/live/$DOMAIN /etc/letsencrypt/archive/$DOMAIN
  sudo chmod 0644 /etc/letsencrypt/archive/$DOMAIN/cert*.pem /etc/letsencrypt/archive/$DOMAIN/chain*.pem /etc/letsencrypt/archive/$DOMAIN/fullchain*.pem
  sudo chmod 0640 /etc/letsencrypt/archive/$DOMAIN/privkey*.pem
fi

# Build and start Docker containers
docker compose up -d --build --remove-orphans
docker image prune -f

# Health check verification
for i in $(seq 1 10); do
  if curl --fail --silent --output /dev/null http://localhost/api/status; then
    echo "============================================="
    echo " DEPLOYMENT & HEALTH CHECK SUCCESSFUL!       "
    echo "============================================="
    exit 0
  fi
  sleep 5
done

docker compose logs --tail=100
exit 1
