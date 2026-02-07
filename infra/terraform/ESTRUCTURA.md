# Estructura del Proyecto CI/CD

```
cicd/
│
├── 📄 README.md                    # Documentación completa
├── 📄 QUICKSTART.md                # Guía de inicio rápido
├── 📄 BUILDSPEC_EXAMPLES.md        # Ejemplos de buildspec
│
├── 🔧 Configuración Principal
│   ├── backend.tf                  # Backend S3 + versiones Terraform
│   ├── providers.tf                # Provider AWS
│   ├── variables.tf                # Variables de entrada
│   ├── locals.tf                   # Configuración local (repos, builds, buckets)
│   ├── data.tf                     # Data sources (account, region)
│   ├── main.tf                     # Módulos principales
│   └── outputs.tf                  # Outputs (URLs, ARNs)
│
├── 📝 Archivos de Ejemplo
│   ├── terraform.tfvars.example    # Ejemplo de variables
│   └── .gitignore                  # Git ignore para Terraform
│
└── 📦 Módulos
    │
    ├── codecommit/                 # Módulo de repositorios Git
    │   ├── main.tf                 # Recurso aws_codecommit_repository
    │   ├── variables.tf            # Variables del módulo
    │   └── outputs.tf              # Outputs (URLs, ARNs)
    │
    ├── s3/                         # Módulo de buckets S3
    │   ├── main.tf                 # Bucket + versioning + encryption + lifecycle
    │   ├── variables.tf            # Variables del módulo
    │   └── outputs.tf              # Outputs (bucket name, ARN)
    │
    ├── codebuild/                  # Módulo de proyectos de build
    │   ├── main.tf                 # CodeBuild project + IAM role + policies
    │   ├── variables.tf            # Variables del módulo
    │   └── outputs.tf              # Outputs (project name, ARN)
    │
    ├── codepipeline/               # Módulo de pipeline CI/CD
    │   ├── main.tf                 # Pipeline + EventBridge triggers + IAM
    │   ├── variables.tf            # Variables del módulo
    │   └── outputs.tf              # Outputs (pipeline name, ARN)
    │
    └── sns/                        # Módulo de notificaciones
        ├── main.tf                 # SNS topic + subscriptions
        ├── variables.tf            # Variables del módulo
        └── outputs.tf              # Outputs (topic ARN)
```

## Flujo de Datos

```
┌─────────────────────────────────────────────────────────────────┐
│                         TERRAFORM ROOT                          │
│                                                                 │
│  locals.tf → Define configuración de:                          │
│    • 2 repositorios (backend, frontend)                        │
│    • 2 proyectos de build                                      │
│    • 2 buckets S3 (artifacts, frontend)                        │
│    • Tags comunes                                              │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                          main.tf                                │
│                                                                 │
│  Instancia módulos con for_each usando locals:                 │
│    • module.codecommit[backend, frontend]                      │
│    • module.s3_buckets[artifacts, frontend]                    │
│    • module.codebuild[backend, frontend]                       │
│    • module.codepipeline (único)                               │
│    • module.sns_notifications (condicional)                    │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                         MÓDULOS                                 │
│                                                                 │
│  Cada módulo es independiente y reutilizable:                  │
│    • Recibe variables                                          │
│    • Crea recursos AWS                                         │
│    • Exporta outputs                                           │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                      RECURSOS AWS                               │
│                                                                 │
│  CodeCommit Repos → CodePipeline → CodeBuild → S3              │
│                          ↓                                      │
│                    EventBridge (triggers)                       │
│                          ↓                                      │
│                    CloudWatch (logs)                            │
│                          ↓                                      │
│                    SNS (notificaciones)                         │
└─────────────────────────────────────────────────────────────────┘
```

## Dependencias entre Módulos

```
┌──────────────┐
│ codecommit   │
└──────┬───────┘
       │
       ├─────────────┐
       │             │
       ↓             ↓
┌──────────┐   ┌──────────┐
│    s3    │   │          │
└────┬─────┘   │          │
     │         │          │
     ↓         │          │
┌──────────┐   │          │
│codebuild │←──┘          │
└────┬─────┘              │
     │                    │
     ↓                    │
┌──────────────┐          │
│ codepipeline │←─────────┘
└──────┬───────┘
       │
       ↓
┌──────────┐
│   sns    │ (opcional)
└──────────┘
```

## Recursos Creados por Módulo

### codecommit (x2)
- `aws_codecommit_repository` - Repositorio Git

### s3 (x2)
- `aws_s3_bucket` - Bucket
- `aws_s3_bucket_versioning` - Versionado
- `aws_s3_bucket_server_side_encryption_configuration` - Encriptación
- `aws_s3_bucket_public_access_block` - Bloqueo público
- `aws_s3_bucket_lifecycle_configuration` - Lifecycle (30 días)

### codebuild (x2)
- `aws_codebuild_project` - Proyecto de build
- `aws_iam_role` - Rol de servicio
- `aws_iam_role_policy` - Políticas inline

### codepipeline (x1)
- `aws_codepipeline` - Pipeline
- `aws_iam_role` - Rol de servicio
- `aws_iam_role_policy` - Políticas inline
- `aws_cloudwatch_event_rule` (x2) - Triggers para cada repo
- `aws_cloudwatch_event_target` (x2) - Targets del pipeline
- `aws_iam_role` - Rol para EventBridge
- `aws_iam_role_policy` - Políticas para EventBridge

### sns (x1, opcional)
- `aws_sns_topic` - Topic de notificaciones
- `aws_sns_topic_subscription` (xN) - Subscripciones por email

## Total de Recursos

Con configuración por defecto (sin SNS):
- **2** CodeCommit repositories
- **2** S3 buckets (con 4 configuraciones cada uno)
- **2** CodeBuild projects (con IAM roles)
- **1** CodePipeline (con 2 stages)
- **2** EventBridge rules + targets
- **~15-20** recursos IAM (roles, policies)

**Total: ~35-40 recursos AWS**

## Variables Requeridas

```hcl
# Mínimas
project_name = "mi-proyecto"    # Requerida
owner        = "mi-equipo"      # Requerida

# Opcionales
aws_region          = "us-east-1"           # Default: us-east-1
notification_emails = ["dev@example.com"]   # Default: []
```

## Outputs Generados

```hcl
# URLs de repositorios
codecommit_repositories = {
  backend = {
    clone_url_http = "https://..."
    clone_url_ssh  = "ssh://..."
    arn            = "arn:aws:..."
  }
  frontend = { ... }
}

# Proyectos de build
codebuild_projects = {
  backend  = { name = "...", arn = "..." }
  frontend = { name = "...", arn = "..." }
}

# Buckets S3
s3_buckets = {
  artifacts = { name = "...", arn = "..." }
  frontend  = { name = "...", arn = "..." }
}

# Pipeline
pipeline_name = "mi-proyecto-pipeline"
pipeline_arn  = "arn:aws:codepipeline:..."
```

## Mejores Prácticas Implementadas

✅ **Modularidad**
- Módulos reutilizables e independientes
- Separación clara de responsabilidades
- Variables parametrizadas

✅ **Seguridad**
- IAM roles con permisos mínimos
- Encriptación en S3
- Block public access en S3
- Versionado habilitado

✅ **Mantenibilidad**
- Código DRY con locals y for_each
- Tags consistentes en todos los recursos
- Documentación completa
- Ejemplos de uso

✅ **Automatización**
- Triggers automáticos con EventBridge
- Lifecycle policies en S3
- Logs centralizados en CloudWatch

✅ **Costo-Efectividad**
- Usa servicios del free tier
- Lifecycle policies para limpiar artifacts
- Compute type pequeño (SMALL)
- 1 solo pipeline para múltiples repos
