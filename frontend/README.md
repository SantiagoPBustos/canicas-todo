# 3D Task Manager - Frontend

Frontend React con Three.js para gestión de tareas en 3D.

## 🎨 Características

- ✅ Cubo de cristal 3D con Three.js
- ✅ Tareas organizadas tipo Tetris
- ✅ Animaciones y efectos visuales
- ✅ Drag & drop de tareas
- ✅ Explosión al eliminar
- ✅ Input flotante para crear tareas
- ✅ Controles de cámara

## 🚀 Desarrollo Local

### Instalar dependencias
```bash
npm install
```

### Configurar API
```bash
cp .env.example .env
# Editar .env con tu API endpoint
```

### Ejecutar en desarrollo
```bash
npm run dev
```

Abre http://localhost:3000

### Build para producción
```bash
npm run build
```

## 📦 Estructura

```
frontend/
├── src/
│   ├── components/
│   │   ├── Scene3D.jsx         # Escena 3D principal
│   │   ├── GlassBottle.jsx     # Cubo de cristal
│   │   ├── TaskCube.jsx        # Cubos de tareas
│   │   ├── TaskInput.jsx       # Input para crear tareas
│   │   └── TaskControls.jsx    # Controles de UI
│   ├── api/
│   │   └── tasks.js            # Cliente API
│   ├── App.jsx                 # Componente principal
│   ├── main.jsx                # Entry point
│   └── index.css               # Estilos globales
├── index.html
├── vite.config.js
├── package.json
└── buildspec.yml
```

## 🎮 Controles

- **Mouse**: Rotar cámara
- **Scroll**: Zoom
- **Click en tarea**: Seleccionar
- **Input superior**: Crear tarea
- **Botón "Ver Tareas"**: Acercar cámara
- **Botón "Completar"**: Marcar como completada
- **Botón "Eliminar"**: Explosión y eliminación

## 🎨 Tecnologías

- React 18
- Three.js
- @react-three/fiber
- @react-three/drei
- Vite

## 📡 API Integration

El frontend se conecta al backend Lambda a través de:

```javascript
VITE_API_URL=https://your-api.execute-api.us-east-1.amazonaws.com
```

## 🚀 Deploy

El deploy se hace automáticamente con CodePipeline a S3 + CloudFront.

### Manual
```bash
npm run build
aws s3 sync dist/ s3://your-frontend-bucket/
```

## 💰 Costos

- S3: $0.50-2/mes
- CloudFront: $0 (50GB free tier primer año)

**Total: $0.50-2/mes**
# Build Fri Feb  6 21:54:12 -05 2026
