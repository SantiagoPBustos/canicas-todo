# Tasks API Backend

Backend API para gestión de tareas con Lambda, API Gateway y DynamoDB.

## 🏗️ Arquitectura

```
API Gateway HTTP API
    ↓
Lambda Functions (Node.js 18)
    ↓
DynamoDB Table
```

## 📋 API Endpoints

### GET /tasks
Lista todas las tareas

**Response:**
```json
{
  "tasks": [
    {
      "id": "uuid",
      "title": "Mi tarea",
      "description": "Descripción",
      "position": { "x": 0, "y": 0, "z": 0 },
      "color": "#3498db",
      "completed": false,
      "createdAt": "2026-02-06T18:00:00Z",
      "updatedAt": "2026-02-06T18:00:00Z"
    }
  ]
}
```

### POST /tasks
Crea una nueva tarea

**Request:**
```json
{
  "title": "Mi tarea",
  "description": "Descripción opcional",
  "position": { "x": 0, "y": 0, "z": 0 },
  "color": "#3498db"
}
```

**Response:**
```json
{
  "task": {
    "id": "uuid",
    "title": "Mi tarea",
    ...
  }
}
```

### GET /tasks/{id}
Obtiene una tarea específica

**Response:**
```json
{
  "task": {
    "id": "uuid",
    "title": "Mi tarea",
    ...
  }
}
```

### PUT /tasks/{id}
Actualiza una tarea

**Request:**
```json
{
  "title": "Título actualizado",
  "position": { "x": 1, "y": 2, "z": 3 },
  "completed": true
}
```

**Response:**
```json
{
  "task": {
    "id": "uuid",
    "title": "Título actualizado",
    ...
  }
}
```

### DELETE /tasks/{id}
Elimina una tarea

**Response:**
```json
{
  "message": "Task deleted successfully",
  "id": "uuid"
}
```

## 🚀 Desarrollo Local

### Instalar dependencias
```bash
npm install
```

### Variables de entorno
```bash
export TABLE_NAME=tasks
```

## 📦 Estructura

```
backend/
├── src/
│   ├── handlers/
│   │   └── tasks.js          # CRUD handlers
│   └── utils/
│       ├── dynamodb.js       # DynamoDB client
│       └── response.js       # HTTP responses
├── package.json
├── buildspec.yml
└── README.md
```

## 🔧 Despliegue

El despliegue se hace automáticamente con CodePipeline cuando haces push a CodeCommit.

### Manual con Terraform
```bash
cd ../infra/terraform
terraform apply
```

## 📊 Modelo de Datos

```javascript
{
  id: String,           // UUID (PK)
  title: String,        // Título de la tarea
  description: String,  // Descripción opcional
  position: {           // Posición 3D en el cubo
    x: Number,
    y: Number,
    z: Number
  },
  color: String,        // Color hex (#RRGGBB)
  completed: Boolean,   // Estado de completado
  createdAt: String,    // ISO timestamp
  updatedAt: String     // ISO timestamp
}
```

## 🧪 Testing

```bash
npm test
```

## 💰 Costos

- Lambda: $0 (1M requests/mes free tier)
- API Gateway: $0 (1M requests/mes free tier primer año)
- DynamoDB: $0 (25GB free tier)

**Total: $0-2/mes**
