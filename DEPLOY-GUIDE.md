# Guía de Despliegue a AWS CodeCommit

## Requisitos Previos
- AWS CLI configurado con credenciales válidas
- Git instalado
- Python 3 y pip instalados
- Infraestructura Terraform ya desplegada

## Pasos Manuales (si prefieres hacerlo paso a paso)

### 1. Instalar git-remote-codecommit
```bash
pip3 install git-remote-codecommit
```

### 2. Agregar repositorios remotos
```bash
cd /home/tilin/personal/conferencias/aws

# Backend
git remote add codecommit-backend codecommit::us-east-1://tasks-3d-backend

# Frontend
git remote add codecommit-frontend codecommit::us-east-1://tasks-3d-frontend
```

### 3. Subir Backend
```bash
# Crear branch solo con código del backend
git subtree split --prefix=backend -b backend-deploy

# Subir a CodeCommit
git push codecommit-backend backend-deploy:main --force

# Limpiar
git branch -D backend-deploy
```

### 4. Subir Frontend
```bash
# Crear branch solo con código del frontend
git subtree split --prefix=frontend -b frontend-deploy

# Subir a CodeCommit
git push codecommit-frontend frontend-deploy:main --force

# Limpiar
git branch -D frontend-deploy
```

## Uso del Script Automático

```bash
# Ejecutar el script
./deploy-to-codecommit.sh
```

## Verificar Despliegue

### Ver estado del pipeline
```bash
aws codepipeline get-pipeline-state \
  --name tasks-3d-pipeline \
  --region us-east-1
```

### Ver builds en progreso
```bash
# Backend
aws codebuild list-builds-for-project \
  --project-name tasks-3d-backend-build \
  --region us-east-1

# Frontend
aws codebuild list-builds-for-project \
  --project-name tasks-3d-frontend-build \
  --region us-east-1
```

### Ver logs de un build específico
```bash
aws codebuild batch-get-builds \
  --ids <build-id> \
  --region us-east-1
```

## Consola AWS
- **Pipeline**: https://console.aws.amazon.com/codesuite/codepipeline/pipelines/tasks-3d-pipeline/view
- **CodeBuild**: https://console.aws.amazon.com/codesuite/codebuild/projects
- **CodeCommit**: https://console.aws.amazon.com/codesuite/codecommit/repositories

## Flujo CI/CD

1. **Push a CodeCommit** → EventBridge detecta el cambio
2. **EventBridge** → Activa CodePipeline
3. **CodePipeline** → Ejecuta stage "Source" (descarga código)
4. **CodePipeline** → Ejecuta stage "Build" (CodeBuild)
5. **CodeBuild** → Lee buildspec.yml y ejecuta comandos
6. **Backend** → Empaqueta Lambda y despliega a API Gateway
7. **Frontend** → Build con Vite y sube a S3
8. **SNS** → Envía notificación de éxito/fallo

## Troubleshooting

### Error: "fatal: ambiguous argument 'backend-deploy'"
```bash
# Limpiar branches anteriores
git branch -D backend-deploy frontend-deploy
```

### Error: "Permission denied"
```bash
# Verificar credenciales AWS
aws sts get-caller-identity

# Reinstalar git-remote-codecommit
pip3 install --upgrade git-remote-codecommit
```

### Pipeline falla en Build
```bash
# Ver logs detallados
aws codebuild batch-get-builds --ids <build-id> --region us-east-1 | jq '.builds[0].logs'
```

## Actualizaciones Futuras

Para actualizar el código después del despliegue inicial:

```bash
# Hacer cambios en tu código local
git add .
git commit -m "feat: nueva funcionalidad"

# Subir backend
git subtree split --prefix=backend -b backend-deploy
git push codecommit-backend backend-deploy:main --force
git branch -D backend-deploy

# Subir frontend
git subtree split --prefix=frontend -b frontend-deploy
git push codecommit-frontend frontend-deploy:main --force
git branch -D frontend-deploy
```

El pipeline se activará automáticamente con cada push.
