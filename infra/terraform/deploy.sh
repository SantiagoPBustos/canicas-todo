#!/bin/bash

# Script para desplegar en diferentes ambientes

set -e

ENVIRONMENT=${1:-prod}
shift || true  # Remove first argument

echo "🚀 Desplegando en ambiente: $ENVIRONMENT"

case $ENVIRONMENT in
  dev)
    echo "📦 Ambiente de desarrollo"
    echo "   CORS: localhost:3000, localhost:3001"
    terraform apply -var-file="terraform.dev.tfvars" "$@"
    ;;
  prod)
    echo "🌐 Ambiente de producción"
    echo "   CORS: https://app.amxops.com"
    terraform apply -var-file="terraform.tfvars" "$@"
    ;;
  *)
    echo "❌ Ambiente no válido. Usa: dev o prod"
    exit 1
    ;;
esac
