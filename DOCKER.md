# 🐳 Docker Development Environment

Desarrollo local completo con Docker.

## 🚀 Quick Start

### 1. Iniciar todos los servicios

```bash
docker-compose up --build
```

Esto iniciará:
- **DynamoDB Local** en `http://localhost:8000`
- **Backend API** en `http://localhost:3001`
- **Frontend React** en `http://localhost:3000`

### 2. Acceder a la aplicación

Abre tu navegador en: **http://localhost:3000**

### 3. Detener servicios

```bash
docker-compose down
```

## 📦 Servicios

### DynamoDB Local
- Puerto: `8000`
- Datos en memoria (se pierden al reiniciar)
- No requiere credenciales AWS

### Backend API
- Puerto: `3001`
- Endpoints: `/tasks`
- Auto-reload con volúmenes

### Frontend
- Puerto: `3000`
- Hot-reload habilitado
- Conectado a backend local

## 🔧 Comandos Útiles

### Ver logs
```bash
docker-compose logs -f
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Reiniciar un servicio
```bash
docker-compose restart backend
docker-compose restart frontend
```

### Reconstruir imágenes
```bash
docker-compose up --build
```

### Ejecutar comandos en contenedores
```bash
# Backend
docker-compose exec backend sh
docker-compose exec backend npm install nueva-dependencia

# Frontend
docker-compose exec frontend sh
docker-compose exec frontend npm install nueva-dependencia
```

### Ver tabla DynamoDB
```bash
aws dynamodb scan \
  --table-name tasks \
  --endpoint-url http://localhost:8000 \
  --region us-east-1 \
  --no-sign-request
```

## 🐛 Troubleshooting

### Puerto ya en uso
```bash
# Cambiar puertos en docker-compose.yml
ports:
  - "3002:3001"  # Backend
  - "3001:3000"  # Frontend
```

### Limpiar todo y empezar de nuevo
```bash
docker-compose down -v
docker-compose up --build
```

### Backend no se conecta a DynamoDB
```bash
# Verificar que DynamoDB esté corriendo
docker-compose ps

# Ver logs de DynamoDB
docker-compose logs dynamodb
```

### Frontend no se conecta al backend
Verifica que `VITE_API_URL` en docker-compose.yml apunte a `http://localhost:3001`

## 📝 Desarrollo

### Modificar código
Los cambios se reflejan automáticamente gracias a los volúmenes:
- Backend: Hot-reload con nodemon (si lo instalas)
- Frontend: Hot-reload con Vite

### Agregar dependencias

**Backend:**
```bash
cd backend
npm install nueva-dependencia
docker-compose restart backend
```

**Frontend:**
```bash
cd frontend
npm install nueva-dependencia
docker-compose restart frontend
```

## 🚀 Pasar a Producción

Una vez que todo funcione localmente:

```bash
cd infra/terraform
terraform init
terraform apply
```

Esto desplegará:
- Lambda (backend)
- API Gateway
- DynamoDB en AWS
- S3 + CloudFront (frontend)

## 💡 Tips

1. **Datos persistentes**: Para mantener datos entre reinicios, configura un volumen para DynamoDB
2. **Performance**: En Mac/Windows, usa Docker Desktop con WSL2 para mejor rendimiento
3. **Debugging**: Usa `console.log` en backend y verás los logs con `docker-compose logs -f backend`

## 🔗 URLs

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- DynamoDB Admin: http://localhost:8000 (usa AWS CLI)

## ✅ Checklist

- [ ] Docker y Docker Compose instalados
- [ ] Puertos 3000, 3001, 8000 disponibles
- [ ] `docker-compose up --build` ejecutado
- [ ] Frontend accesible en http://localhost:3000
- [ ] Backend responde en http://localhost:3001/tasks
