#!/bin/bash
set -e

DOCKER_IMAGE=${1:-"ghcr.io/goosen-x/kotokodik:latest"}

echo "=== Deploying Kotokodik ==="
~/deploy-scripts/deploy-docker.sh kotokodik $DOCKER_IMAGE 3003 kotokodik.ru
