# Guía: Configurar Dominio Cloudflare con AWS

## 📋 Paso 1: Crear API Token en Cloudflare

### Obtener el Token:
1. Abre en tu navegador: https://dash.cloudflare.com/profile/api-tokens
2. Click en el botón azul **"Create Token"**
3. Busca el template **"Edit zone DNS"**
4. Click en **"Use template"**

### Configurar Permisos:
Verás esta configuración:

```
Token name: Edit zone DNS

Permissions:
  Zone | DNS | Edit
  Zone | Zone | Read

Zone Resources:
  Include | Specific zone | [Selecciona tu dominio del dropdown]

Client IP Address Filtering: (déjalo vacío)
TTL: (déjalo en default)
```

5. Click **"Continue to summary"**
6. Click **"Create Token"**
7. ⚠️ **COPIA EL TOKEN AHORA** - solo se muestra una vez (empieza con `y3_...`)
8. Guárdalo temporalmente en un lugar seguro

---

## 📍 Paso 2: Obtener Zone ID

1. Ve al dashboard de Cloudflare: https://dash.cloudflare.com
2. Click en tu dominio
3. Scroll down en la página principal
4. En el lado derecho verás la sección **"API"**
5. Copia el **"Zone ID"** (32 caracteres alfanuméricos)

---

## 🔒 Paso 3: Guardar en AWS Systems Manager Parameter Store

### ¿Qué es SecureString?
- **SecureString**: Encriptado automáticamente con AWS KMS (para datos sensibles)
- **String**: Texto plano (para datos no sensibles)

### Comandos para crear los parámetros:

```bash
# 1. API Token (SecureString - ENCRIPTADO)
aws ssm put-parameter \
  --name '/tasks-3d/cloudflare/api_token' \
  --value 'PEGA_TU_TOKEN_AQUI' \
  --type SecureString \
  --description 'Cloudflare API Token for DNS management' \
  --region us-east-1

# 2. Zone ID (String)
aws ssm put-parameter \
  --name '/tasks-3d/cloudflare/zone_id' \
  --value 'PEGA_TU_ZONE_ID_AQUI' \
  --type String \
  --description 'Cloudflare Zone ID' \
  --region us-east-1

# 3. Dominio (String)
aws ssm put-parameter \
  --name '/tasks-3d/cloudflare/domain' \
  --value 'tudominio.com' \
  --type String \
  --description 'Domain name' \
  --region us-east-1
```

⚠️ **Reemplaza los valores:**
- `PEGA_TU_TOKEN_AQUI` → Tu token de Cloudflare
- `PEGA_TU_ZONE_ID_AQUI` → Tu Zone ID
- `tudominio.com` → Tu dominio real

---

## ✅ Paso 4: Verificar que se crearon correctamente

```bash
# Ver el token (desencriptado)
aws ssm get-parameter \
  --name '/tasks-3d/cloudflare/api_token' \
  --with-decryption \
  --region us-east-1

# Ver zone ID
aws ssm get-parameter \
  --name '/tasks-3d/cloudflare/zone_id' \
  --region us-east-1

# Ver dominio
aws ssm get-parameter \
  --name '/tasks-3d/cloudflare/domain' \
  --region us-east-1
```

---

## 🚀 Paso 5: Aplicar Terraform

Una vez creados los parámetros:

```bash
cd infra/terraform

# Inicializar provider de Cloudflare
terraform init

# Ver los cambios que se aplicarán
terraform plan

# Aplicar cambios
terraform apply
```

---

## 📦 Archivos Terraform Creados

Ya están creados estos archivos en `infra/terraform/`:

1. **cloudflare-data.tf** - Lee parámetros de SSM
2. **cloudflare-provider.tf** - Configura provider de Cloudflare
3. **cloudflare-dns.tf** - Crea registros DNS (@ y www)

---

## 🔐 Ventajas de este Método

✅ Token nunca está en el código
✅ Token encriptado con KMS en AWS
✅ No se sube a GitHub
✅ Terraform lee directamente de SSM
✅ Fácil de rotar el token sin cambiar código

---

## 🆘 Troubleshooting

### Error: "Parameter already exists"
Si el parámetro ya existe, usa `--overwrite`:
```bash
aws ssm put-parameter \
  --name '/tasks-3d/cloudflare/api_token' \
  --value 'NUEVO_TOKEN' \
  --type SecureString \
  --overwrite \
  --region us-east-1
```

### Error: "Access Denied" en Terraform
Verifica que el token de Cloudflare tenga los permisos correctos:
- Zone | DNS | Edit
- Zone | Zone | Read

---

## 📝 Notas

- El token de Cloudflare no expira por defecto (pero puedes configurar TTL)
- Puedes ver/revocar tokens en: https://dash.cloudflare.com/profile/api-tokens
- Los parámetros SSM son gratuitos (hasta 10,000 parámetros)
- SecureString usa la KMS key por defecto de AWS (gratis)
