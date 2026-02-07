# Testing API Endpoints

## Setup

1. Desplegar infraestructura:
```bash
cd ../infra/terraform
terraform apply
```

2. Obtener API endpoint:
```bash
terraform output api_endpoint
```

## Test con curl

### 1. Crear tarea
```bash
curl -X POST https://your-api-id.execute-api.us-east-1.amazonaws.com/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Mi primera tarea",
    "description": "Descripción de prueba",
    "position": {"x": 0, "y": 0, "z": 0},
    "color": "#3498db"
  }'
```

### 2. Listar tareas
```bash
curl https://your-api-id.execute-api.us-east-1.amazonaws.com/tasks
```

### 3. Obtener tarea específica
```bash
curl https://your-api-id.execute-api.us-east-1.amazonaws.com/tasks/{task-id}
```

### 4. Actualizar tarea
```bash
curl -X PUT https://your-api-id.execute-api.us-east-1.amazonaws.com/tasks/{task-id} \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Tarea actualizada",
    "position": {"x": 1, "y": 2, "z": 3},
    "completed": true
  }'
```

### 5. Eliminar tarea
```bash
curl -X DELETE https://your-api-id.execute-api.us-east-1.amazonaws.com/tasks/{task-id}
```

## Test con JavaScript (Frontend)

```javascript
const API_URL = 'https://your-api-id.execute-api.us-east-1.amazonaws.com';

// Crear tarea
async function createTask(task) {
  const response = await fetch(`${API_URL}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task)
  });
  return response.json();
}

// Listar tareas
async function getTasks() {
  const response = await fetch(`${API_URL}/tasks`);
  return response.json();
}

// Obtener tarea
async function getTask(id) {
  const response = await fetch(`${API_URL}/tasks/${id}`);
  return response.json();
}

// Actualizar tarea
async function updateTask(id, updates) {
  const response = await fetch(`${API_URL}/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  });
  return response.json();
}

// Eliminar tarea
async function deleteTask(id) {
  const response = await fetch(`${API_URL}/tasks/${id}`, {
    method: 'DELETE'
  });
  return response.json();
}

// Ejemplo de uso
(async () => {
  // Crear
  const task = await createTask({
    title: 'Test task',
    description: 'Testing API',
    position: { x: 0, y: 0, z: 0 },
    color: '#3498db'
  });
  console.log('Created:', task);

  // Listar
  const tasks = await getTasks();
  console.log('All tasks:', tasks);

  // Actualizar
  const updated = await updateTask(task.task.id, {
    completed: true
  });
  console.log('Updated:', updated);

  // Eliminar
  const deleted = await deleteTask(task.task.id);
  console.log('Deleted:', deleted);
})();
```

## Verificar en AWS Console

### CloudWatch Logs
```bash
aws logs tail /aws/lambda/your-project-tasks --follow
```

### DynamoDB
```bash
aws dynamodb scan --table-name your-project-tasks
```

### API Gateway
```bash
aws apigatewayv2 get-apis
```
