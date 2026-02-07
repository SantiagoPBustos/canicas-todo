# Proyecto AWS - CI/CD Completo

Proyecto completo con infraestructura CI/CD, backend y frontend.

## 📁 Estructura del Proyecto

```
aws/
├── infra/
│   └── terraform/          # Infraestructura CI/CD en Terraform
│       ├── INDEX.md        # 👈 Empieza aquí para la documentación
│       ├── RESUMEN.md
│       ├── QUICKSTART.md
│       ├── README.md
│       ├── *.tf            # Archivos Terraform
│       └── modules/        # Módulos reutilizables
│
├── backend/                # Código del backend (API)
│   ├── src/
│   │   ├── handlers/
│   │   │   └── tasks.js    # CRUD handlers
│   │   └── utils/
│   │       ├── dynamodb.js # DynamoDB client
│   │       └── response.js # HTTP responses
│   ├── index.js            # Lambda router
│   ├── package.json
│   ├── buildspec.yml
│   ├── package-lambda.sh
│   ├── TESTING.md
│   └── README.md
│
└── frontend/               # Código del frontend
    └── (tu código aquí)
```

## 🚀 Quick Start

### 1. Desplegar Infraestructura

```bash
cd infra/terraform
cat INDEX.md              # Lee la documentación
./validate.sh             # Valida configuración
terraform init
terraform apply
```

### 2. Configurar Repositorios

Después del deploy, obtendrás las URLs de los repositorios:

```bash
cd infra/terraform
terraform output codecommit_repositories
```

### 3. Clonar y Desarrollar

```bash
# Instalar helper
pip install git-remote-codecommit

# Clonar repos
cd ../../backend
git clone codecommit::us-east-1://tu-proyecto-backend .

cd ../frontend
git clone codecommit::us-east-1://tu-proyecto-frontend .
```

## 📚 Documentación

Toda la documentación de infraestructura está en `infra/terraform/`:

- **INDEX.md** - Índice de navegación
- **RESUMEN.md** - Resumen ejecutivo
- **QUICKSTART.md** - Guía de inicio rápido
- **README.md** - Documentación completa
- **ESTRUCTURA.md** - Arquitectura detallada
- **BUILDSPEC_EXAMPLES.md** - Ejemplos de buildspec

## 🏗️ Infraestructura

La infraestructura incluye:

- ✅ 2 Repositorios CodeCommit (backend + frontend)
- ✅ 2 Buckets S3 (artifacts + frontend hosting)
- ✅ 2 Proyectos CodeBuild
- ✅ 1 Pipeline CodePipeline
- ✅ EventBridge triggers automáticos
- ✅ CloudWatch Logs
- ✅ IAM roles y policies

## 💰 Costos

- **Primer año (Free Tier)**: $0-2/mes
- **Después**: $2-10/mes

## 📞 Soporte

Para más información, consulta la documentación en `infra/terraform/INDEX.md`
