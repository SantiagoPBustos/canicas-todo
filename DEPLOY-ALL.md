# 🚀 Deploy All Script

Script automatizado para desplegar toda la infraestructura y aplicación en AWS.

## 📋 Requisitos Previos

- AWS CLI configurado con credenciales
- Terraform instalado
- Git instalado
- Python 3 con pip

## 🎯 Características

### Ambientes Soportados
- **Development**: CORS localhost, sin dominio custom
- **Production**: CORS restrictivo, dominio custom opcional

### Configuración Cloudflare (Opcional)
- Solicita dominio y subdominios
- Almacena API token en AWS SSM (encriptado)
- Crea certificados SSL automáticamente
- Configura DNS en Cloudflare

### Despliegue Automático
1. Valida prerequisitos
2. Despliega infraestructura Terraform
3. Configura git-remote-codecommit
4. Despliega backend a CodeCommit
5. Despliega frontend a CodeCommit
6. Espera pipeline CI/CD
7. Invalida CloudFront cache

## 🚀 Uso

### Ejecución Simple
```bash
./deploy-all.sh
```

### Flujo Interactivo

#### 1. Selección de Ambiente
```
🌍 Select environment:
1) Development (localhost CORS)
2) Production (custom domain)
Enter choice [1-2]:
```

#### 2. Configuración Cloudflare (Solo Production)
```
☁️  Do you want to configure a custom domain with Cloudflare?
Deploy custom domain? [y/N]: y

📝 Cloudflare Configuration
Enter your domain (e.g., yourdomain.com): tudominio.com
Enter subdomain for frontend (e.g., app): app
Enter subdomain for backend (e.g., api): api
Enter Cloudflare API Token: ****
Enter Cloudflare Zone ID: ****
```

#### 3. Despliegue Automático
El script ejecutará:
- ✅ Terraform init & apply
- ✅ Deploy backend a CodeCommit
- ✅ Deploy frontend a CodeCommit
- ✅ Espera pipeline (90s)
- ✅ Invalida CloudFront

## 📊 Ejemplo de Salida

### Development
```
✅ DEPLOYMENT COMPLETED SUCCESSFULLY

📊 Deployment Summary:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🌐 Frontend: https://drf39gpqlnui1.cloudfront.net
🔌 Backend:  https://585s0ej3f5.execute-api.us-east-1.amazonaws.com

📦 Resources Deployed:
  ✅ Lambda function
  ✅ API Gateway
  ✅ DynamoDB table
  ✅ S3 buckets
  ✅ CloudFront distribution
  ✅ CodePipeline
  ✅ CodeBuild projects
```

### Production con Cloudflare
```
✅ DEPLOYMENT COMPLETED SUCCESSFULLY

📊 Deployment Summary:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🌐 Frontend: https://app.tudominio.com
🔌 Backend:  https://api.tudominio.com

⏳ DNS propagation: 5-10 minutes
⏳ SSL certificates: Already issued

📦 Resources Deployed:
  ✅ Lambda function
  ✅ API Gateway
  ✅ DynamoDB table
  ✅ S3 buckets
  ✅ CloudFront distribution
  ✅ CodePipeline
  ✅ CodeBuild projects
  ✅ SSL certificates
  ✅ Custom domains
  ✅ DNS records

🔐 Security:
  ✅ CORS configured
  ✅ S3 private (CloudFront OAC)
  ✅ SSL/TLS encryption
```

## ⏱️ Tiempos de Despliegue

| Componente | Tiempo |
|------------|--------|
| Terraform apply | 5-10 min |
| CodePipeline | 2-3 min |
| CloudFront invalidation | 2-3 min |
| DNS propagation | 5-10 min |
| **Total (sin Cloudflare)** | **~10-15 min** |
| **Total (con Cloudflare)** | **~15-25 min** |

## 🔧 Troubleshooting

### Error: "Terraform not found"
```bash
# Instalar Terraform
brew install terraform  # macOS
# o descargar de terraform.io
```

### Error: "AWS CLI not found"
```bash
# Instalar AWS CLI
pip3 install awscli
aws configure
```

### Error: "Pipeline failed"
```bash
# Ver logs del pipeline
aws codepipeline get-pipeline-state --name tasks-3d-pipeline --region us-east-1

# Ver logs de CodeBuild
aws logs tail /aws/codebuild/tasks-3d-backend-build --follow
```

### Error: "Certificate validation timeout"
```bash
# Verificar registros DNS en Cloudflare
# Los registros _acme-challenge deben estar presentes
```

## 🔄 Re-despliegue

Para re-desplegar después de cambios:

```bash
# Opción 1: Script completo (recomendado)
./deploy-all.sh

# Opción 2: Solo infraestructura
cd infra/terraform
./deploy.sh prod

# Opción 3: Solo código
./deploy-to-codecommit.sh
```

## 🗑️ Destruir Infraestructura

```bash
cd infra/terraform
terraform destroy -var-file="terraform.tfvars"
```

⚠️ **Advertencia**: Esto eliminará todos los recursos de AWS.

## 📝 Notas

- El script es **idempotente**: puedes ejecutarlo múltiples veces
- Los secretos se almacenan en **AWS SSM** (encriptados)
- El API token de Cloudflare **nunca** se guarda en archivos
- Los certificados SSL se crean y validan **automáticamente**

## 🆘 Soporte

Si encuentras problemas:
1. Revisa los logs del script
2. Verifica credenciales AWS
3. Consulta CLOUDFLARE-SETUP.md
4. Consulta ENVIRONMENTS.md
