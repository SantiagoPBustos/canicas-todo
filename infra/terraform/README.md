# CI/CD Infrastructure with Terraform

Infraestructura completa de CI/CD en AWS usando Terraform siguiendo mejores prácticas.

## Arquitectura

```
CodeCommit (Backend + Frontend)
    ↓
CodePipeline (1 pipeline, 2 stages)
    ↓
CodeBuild (Backend + Frontend builds)
    ↓
S3 (Artifacts + Frontend hosting)
    ↓
CloudWatch (Logs + Monitoring)
```

## Servicios Incluidos

- **CodeCommit**: 2 repositorios (backend, frontend)
- **CodeBuild**: 2 proyectos de build
- **CodePipeline**: 1 pipeline con triggers automáticos
- **S3**: 2 buckets (artifacts, frontend hosting)
- **SNS**: Notificaciones por email (opcional)
- **CloudWatch**: Logs y eventos
- **IAM**: Roles y políticas con permisos mínimos

## Estructura del Proyecto

```
cicd/
├── main.tf                 # Configuración principal
├── variables.tf            # Variables de entrada
├── outputs.tf              # Outputs
├── locals.tf               # Configuración local
├── providers.tf            # Providers AWS
├── backend.tf              # Backend S3
├── data.tf                 # Data sources
├── .gitignore             # Git ignore
├── terraform.tfvars.example
├── README.md
└── modules/
    ├── codecommit/        # Módulo de repositorios
    ├── codebuild/         # Módulo de builds
    ├── codepipeline/      # Módulo de pipeline
    ├── s3/                # Módulo de S3
    └── sns/               # Módulo de notificaciones
```

## Requisitos Previos

1. AWS CLI configurado
2. Terraform >= 1.0
3. Bucket S3 para el state de Terraform

## Configuración Inicial

### 1. Crear bucket para Terraform state

```bash
aws s3 mb s3://your-terraform-state-bucket --region us-east-1
aws s3api put-bucket-versioning \
  --bucket your-terraform-state-bucket \
  --versioning-configuration Status=Enabled
```

### 2. Actualizar backend.tf

Edita `backend.tf` y actualiza el nombre del bucket:

```hcl
terraform {
  backend "s3" {
    bucket = "your-terraform-state-bucket"  # <-- Cambiar aquí
    key    = "cicd/terraform.tfstate"
    region = "us-east-1"
  }
}
```

### 3. Crear terraform.tfvars

```bash
cp terraform.tfvars.example terraform.tfvars
```

Edita `terraform.tfvars` con tus valores:

```hcl
project_name = "my-api"
owner        = "devops-team"
aws_region   = "us-east-1"

notification_emails = [
  "devops@example.com"
]
```

## Despliegue

### 1. Inicializar Terraform

```bash
terraform init
```

### 2. Validar configuración

```bash
terraform validate
terraform fmt -recursive
```

### 3. Planificar cambios

```bash
terraform plan
```

### 4. Aplicar infraestructura

```bash
terraform apply
```

## Outputs

Después del despliegue, obtendrás:

```bash
terraform output
```

Ejemplo de outputs:

```
codecommit_repositories = {
  backend = {
    clone_url_http = "https://git-codecommit.us-east-1.amazonaws.com/v1/repos/my-api-backend"
    clone_url_ssh  = "ssh://git-codecommit.us-east-1.amazonaws.com/v1/repos/my-api-backend"
  }
  frontend = {
    clone_url_http = "https://git-codecommit.us-east-1.amazonaws.com/v1/repos/my-api-frontend"
    clone_url_ssh  = "ssh://git-codecommit.us-east-1.amazonaws.com/v1/repos/my-api-frontend"
  }
}

pipeline_name = "my-api-pipeline"
```

## Uso de los Repositorios

### Configurar credenciales Git

```bash
# Instalar git-remote-codecommit
pip install git-remote-codecommit

# Clonar repositorio
git clone codecommit::us-east-1://my-api-backend
```

### Buildspec para Backend (Lambda)

Crea `buildspec.yml` en el repo backend:

```yaml
version: 0.2

phases:
  install:
    runtime-versions:
      python: 3.11
  pre_build:
    commands:
      - echo Installing dependencies...
      - pip install -r requirements.txt -t .
  build:
    commands:
      - echo Build started on `date`
      - echo Running tests...
      - python -m pytest tests/
  post_build:
    commands:
      - echo Build completed on `date`

artifacts:
  files:
    - '**/*'
```

### Buildspec para Frontend (S3)

Crea `buildspec.yml` en el repo frontend:

```yaml
version: 0.2

phases:
  install:
    runtime-versions:
      nodejs: 18
  pre_build:
    commands:
      - echo Installing dependencies...
      - npm ci
  build:
    commands:
      - echo Build started on `date`
      - npm run build
  post_build:
    commands:
      - echo Build completed on `date`

artifacts:
  files:
    - '**/*'
  base-directory: dist
```

## Costos Estimados

### Free Tier (primer año)
- CodeCommit: $0 (5 usuarios)
- CodePipeline: $0 (1 pipeline)
- CodeBuild: $0 (100 min/mes)
- S3: $0 (5GB)
- **Total: ~$0-2/mes**

### Después del Free Tier
- CodeCommit: $0-1/mes
- CodePipeline: $0 (1 pipeline gratis)
- CodeBuild: $1.50-5/mes (300-1000 min)
- S3: $0.50-2/mes
- **Total: ~$2-8/mes**

## Optimizaciones de Costo

1. **Lifecycle policies en S3**: Elimina artifacts viejos automáticamente (configurado a 30 días)
2. **Build pequeño**: Usa `BUILD_GENERAL1_SMALL` (incluido en free tier)
3. **Cache de dependencias**: Reduce tiempo de build
4. **1 solo pipeline**: Maneja backend y frontend en el mismo pipeline

## Mejores Prácticas Implementadas

✅ **Seguridad**
- Encriptación en S3
- Block public access en S3
- IAM roles con permisos mínimos
- Versionado habilitado

✅ **Modularidad**
- Módulos reutilizables
- Separación de responsabilidades
- Variables parametrizadas

✅ **Mantenibilidad**
- Código DRY con locals
- Outputs descriptivos
- Tags consistentes
- Documentación completa

✅ **Automatización**
- Triggers automáticos en commits
- Lifecycle policies
- Logs centralizados

## Troubleshooting

### Error: "Repository already exists"

Si los repositorios ya existen, impórtalos:

```bash
terraform import 'module.codecommit["backend"].aws_codecommit_repository.this' my-api-backend
```

### Error: "Bucket already exists"

Cambia el nombre del bucket en `locals.tf` o importa:

```bash
terraform import 'module.s3_buckets["artifacts"].aws_s3_bucket.this' my-bucket-name
```

### Pipeline no se ejecuta automáticamente

Verifica que EventBridge tenga permisos:

```bash
aws events list-rules --name-prefix my-api-pipeline
```

## Limpieza

Para destruir toda la infraestructura:

```bash
# Vaciar buckets S3 primero
aws s3 rm s3://my-api-artifacts-123456789012 --recursive
aws s3 rm s3://my-api-frontend-123456789012 --recursive

# Destruir infraestructura
terraform destroy
```

## Próximos Pasos

1. **Agregar stage de Deploy**:
   - Lambda para backend
   - S3 + CloudFront para frontend

2. **Agregar testing**:
   - Unit tests en CodeBuild
   - Integration tests

3. **Agregar ambientes**:
   - Dev, Staging, Production
   - Workspaces de Terraform

4. **Agregar seguridad**:
   - CodeGuru para análisis de código
   - Secrets Manager para credenciales

## Soporte

Para más información sobre los servicios:
- [CodeCommit](https://docs.aws.amazon.com/codecommit/)
- [CodeBuild](https://docs.aws.amazon.com/codebuild/)
- [CodePipeline](https://docs.aws.amazon.com/codepipeline/)
