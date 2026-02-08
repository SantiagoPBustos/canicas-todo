# Gestión de Ambientes (Dev vs Prod)

## 🎯 Estrategia

**Un solo branch (main)** con configuración por ambiente usando variables de Terraform.

## 🔧 Configuración CORS por Ambiente

### Desarrollo (dev)
```bash
CORS Origins:
- http://localhost:3000 (frontend)
- http://localhost:3001 (backend local)
```

### Producción (prod)
```bash
CORS Origins:
- https://app.yourdomain.com
```

## 📁 Archivos de Configuración

```
infra/terraform/
├── terraform.tfvars       # Producción (environment = "prod")
├── terraform.dev.tfvars   # Desarrollo (environment = "dev")
└── deploy.sh              # Script de despliegue
```

## 🚀 Comandos de Despliegue

### Desarrollo Local
```bash
cd infra/terraform
./deploy.sh dev
```

### Producción
```bash
cd infra/terraform
./deploy.sh prod
```

O manualmente:
```bash
# Dev
terraform apply -var-file="terraform.dev.tfvars"

# Prod
terraform apply -var-file="terraform.tfvars"
```

## 🐳 Docker Compose Local

Para desarrollo local con Docker:

```yaml
# docker-compose.yml
version: '3.8'

services:
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - VITE_API_URL=http://localhost:3001
    volumes:
      - ./frontend:/app
      - /app/node_modules

  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      - TABLE_NAME=tasks-3d-tasks
      - AWS_REGION=us-east-1
      - NODE_ENV=development
    volumes:
      - ./backend:/app
      - /app/node_modules
```

Ejecutar:
```bash
docker-compose up
```

## 🔄 Flujo de Trabajo

1. **Desarrollo Local:**
   ```bash
   # Levantar servicios
   docker-compose up
   
   # Aplicar infra dev (si necesitas API Gateway real)
   cd infra/terraform
   ./deploy.sh dev
   ```

2. **Probar Cambios:**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:3001
   - CORS permite localhost

3. **Deploy a Producción:**
   ```bash
   # Commit cambios
   git add .
   git commit -m "feat: nueva funcionalidad"
   git push origin main
   
   # Deploy infra prod
   cd infra/terraform
   ./deploy.sh prod
   
   # Deploy código (automático vía CI/CD)
   # O manual:
   cd ../..
   ./deploy-to-codecommit.sh
   ```

## 🔐 Variables de Entorno

### Frontend (.env.development)
```bash
VITE_API_URL=http://localhost:3001
```

### Frontend (.env.production)
```bash
VITE_API_URL=https://api.yourdomain.com
```

### Backend (local)
```bash
TABLE_NAME=tasks-3d-tasks
AWS_REGION=us-east-1
NODE_ENV=development
```

## ⚠️ Notas Importantes

- **NO necesitas branches separados** (dev/prod)
- **Un solo branch (main)** con configuración por ambiente
- **CORS se ajusta automáticamente** según el ambiente
- **Docker para desarrollo local** sin tocar AWS
- **Terraform para infra** en ambos ambientes

## 🆘 Troubleshooting

### Error CORS en desarrollo
Verifica que el ambiente sea "dev":
```bash
cd infra/terraform
terraform output | grep environment
```

### Error CORS en producción
Verifica que uses el dominio correcto:
```bash
curl -I https://app.yourdomain.com
```

### Cambiar de ambiente
```bash
# Ver ambiente actual
terraform show | grep environment

# Cambiar a dev
./deploy.sh dev

# Cambiar a prod
./deploy.sh prod
```
