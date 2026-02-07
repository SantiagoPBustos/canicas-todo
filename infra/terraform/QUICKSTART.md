# Quick Start Guide

## 1. Configuración Inicial (5 minutos)

### Crear bucket para Terraform state

```bash
# Reemplaza con tu nombre de bucket único
BUCKET_NAME="tu-empresa-terraform-state-$(date +%s)"

aws s3 mb s3://${BUCKET_NAME} --region us-east-1

aws s3api put-bucket-versioning \
  --bucket ${BUCKET_NAME} \
  --versioning-configuration Status=Enabled

aws s3api put-bucket-encryption \
  --bucket ${BUCKET_NAME} \
  --server-side-encryption-configuration '{
    "Rules": [{
      "ApplyServerSideEncryptionByDefault": {
        "SSEAlgorithm": "AES256"
      }
    }]
  }'

echo "Bucket creado: ${BUCKET_NAME}"
```

### Actualizar configuración

```bash
# 1. Editar backend.tf
sed -i "s/your-terraform-state-bucket/${BUCKET_NAME}/g" backend.tf

# 2. Crear terraform.tfvars
cp terraform.tfvars.example terraform.tfvars

# 3. Editar terraform.tfvars con tus valores
nano terraform.tfvars
```

Contenido mínimo de `terraform.tfvars`:

```hcl
project_name = "mi-proyecto"
owner        = "mi-equipo"
```

## 2. Desplegar Infraestructura (2 minutos)

```bash
# Inicializar
terraform init

# Validar
terraform validate

# Ver plan
terraform plan

# Aplicar
terraform apply -auto-approve
```

## 3. Obtener URLs de Repositorios

```bash
# Ver todos los outputs
terraform output

# Solo URLs de repos
terraform output -json codecommit_repositories | jq -r '.backend.clone_url_http'
terraform output -json codecommit_repositories | jq -r '.frontend.clone_url_http'
```

## 4. Configurar Git y Clonar Repos

### Opción A: git-remote-codecommit (Recomendado)

```bash
# Instalar
pip install git-remote-codecommit

# Clonar backend
git clone codecommit::us-east-1://mi-proyecto-backend

# Clonar frontend
git clone codecommit::us-east-1://mi-proyecto-frontend
```

### Opción B: HTTPS con credenciales

```bash
# Configurar credenciales
aws codecommit credential-helper configure

# Clonar
git clone https://git-codecommit.us-east-1.amazonaws.com/v1/repos/mi-proyecto-backend
```

## 5. Crear Buildspec en cada Repo

### Backend (Python + Lambda)

```bash
cd mi-proyecto-backend

cat > buildspec.yml << 'EOF'
version: 0.2

phases:
  install:
    runtime-versions:
      python: 3.11
  pre_build:
    commands:
      - pip install -r requirements.txt -t .
  build:
    commands:
      - echo "Build completed"

artifacts:
  files:
    - '**/*'
EOF

git add buildspec.yml
git commit -m "Add buildspec"
git push origin main
```

### Frontend (React)

```bash
cd mi-proyecto-frontend

cat > buildspec.yml << 'EOF'
version: 0.2

phases:
  install:
    runtime-versions:
      nodejs: 18
  pre_build:
    commands:
      - npm ci
  build:
    commands:
      - npm run build

artifacts:
  files:
    - '**/*'
  base-directory: build
EOF

git add buildspec.yml
git commit -m "Add buildspec"
git push origin main
```

## 6. Verificar Pipeline

```bash
# Ver estado del pipeline
PIPELINE_NAME=$(terraform output -raw pipeline_name)

aws codepipeline get-pipeline-state \
  --name ${PIPELINE_NAME} \
  --query 'stageStates[*].[stageName,latestExecution.status]' \
  --output table
```

## 7. Ver Logs de Build

```bash
# Listar builds recientes
aws codebuild list-builds --max-items 5

# Ver logs de un build específico
BUILD_ID="tu-build-id"
aws codebuild batch-get-builds --ids ${BUILD_ID} \
  --query 'builds[0].logs.deepLink' \
  --output text
```

## Comandos Útiles

### Ver recursos creados

```bash
# Repositorios
aws codecommit list-repositories

# Proyectos de build
aws codebuild list-projects

# Pipelines
aws codepipeline list-pipelines

# Buckets S3
aws s3 ls | grep $(terraform output -raw project_name)
```

### Forzar ejecución del pipeline

```bash
PIPELINE_NAME=$(terraform output -raw pipeline_name)

aws codepipeline start-pipeline-execution \
  --name ${PIPELINE_NAME}
```

### Ver costos actuales

```bash
# Costos del mes actual
aws ce get-cost-and-usage \
  --time-period Start=$(date +%Y-%m-01),End=$(date +%Y-%m-%d) \
  --granularity MONTHLY \
  --metrics BlendedCost \
  --group-by Type=SERVICE \
  --filter file://<(cat <<EOF
{
  "Tags": {
    "Key": "Project",
    "Values": ["$(terraform output -raw project_name)"]
  }
}
EOF
)
```

## Troubleshooting Rápido

### Pipeline no se ejecuta automáticamente

```bash
# Verificar EventBridge rules
aws events list-rules --name-prefix $(terraform output -raw pipeline_name)

# Ver targets de la rule
RULE_NAME="tu-rule-name"
aws events list-targets-by-rule --rule ${RULE_NAME}
```

### Build falla

```bash
# Ver últimos builds
aws codebuild list-builds-for-project \
  --project-name mi-proyecto-backend-build \
  --max-items 5

# Ver detalles del build
BUILD_ID="tu-build-id"
aws codebuild batch-get-builds --ids ${BUILD_ID}
```

### Permisos insuficientes

```bash
# Verificar rol de CodeBuild
aws iam get-role --role-name mi-proyecto-backend-build-codebuild-role

# Ver políticas adjuntas
aws iam list-role-policies --role-name mi-proyecto-backend-build-codebuild-role
```

## Limpieza Completa

```bash
# 1. Vaciar buckets S3
PROJECT_NAME=$(terraform output -raw project_name)
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)

aws s3 rm s3://${PROJECT_NAME}-artifacts-${ACCOUNT_ID} --recursive
aws s3 rm s3://${PROJECT_NAME}-frontend-${ACCOUNT_ID} --recursive

# 2. Destruir infraestructura
terraform destroy -auto-approve

# 3. Eliminar state bucket (opcional)
aws s3 rb s3://${BUCKET_NAME} --force
```

## Próximos Pasos

1. **Agregar Deploy Stage**: Ver `README.md` para ejemplos
2. **Configurar notificaciones**: Descomentar módulo SNS en `main.tf`
3. **Agregar tests**: Actualizar buildspec con comandos de testing
4. **Configurar ambientes**: Usar Terraform workspaces

## Recursos

- [Documentación completa](./README.md)
- [Ejemplos de buildspec](./BUILDSPEC_EXAMPLES.md)
- [AWS CodePipeline Docs](https://docs.aws.amazon.com/codepipeline/)
- [AWS CodeBuild Docs](https://docs.aws.amazon.com/codebuild/)
