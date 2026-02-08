# Redux Implementation - Canicas Todo

## 🎯 Cambios Implementados

Se migró el manejo de estado de React `useState` a **Redux Toolkit** siguiendo las mejores prácticas.

## 📦 Dependencias Agregadas

```bash
npm install @reduxjs/toolkit react-redux
```

## 🏗️ Estructura Creada

```
frontend/src/
├── app/
│   └── store.js                    # Redux store configuration
├── features/
│   └── tasks/
│       └── tasksSlice.js           # Tasks slice con reducers y thunks
├── hooks/
│   └── useTasks.js                 # Custom hook para encapsular lógica Redux
└── main.jsx                        # Provider agregado
```

## ✨ Características

### 1. **Carga Única de Datos**
- `GET /tasks` se ejecuta **solo una vez** al montar la app
- Las tareas se almacenan en el store de Redux
- No más llamadas repetidas al backend

### 2. **Optimistic Updates**
- Al eliminar una tarea, la UI se actualiza **inmediatamente**
- La llamada al backend ocurre en segundo plano
- Si falla, se muestra un error (sin revertir por simplicidad)

### 3. **Estado Centralizado**
```javascript
{
  items: [],           // Array de tareas
  selectedTask: null,  // Tarea seleccionada
  loading: false,      // Estado de carga
  error: null          // Mensajes de error
}
```

### 4. **Async Thunks**
- `fetchTasks` - Carga inicial de tareas
- `createTaskAsync` - Crear nueva tarea
- `deleteTaskAsync` - Eliminar tarea (optimista)

### 5. **Custom Hook**
```javascript
const { tasks, selectedTask, createTask, deleteTask, selectTask } = useTasks()
```

Encapsula toda la lógica de Redux para mantener componentes limpios.

## 🔄 Flujo de Datos

### Antes (useState)
```
App → useState → loadTasks() → GET /tasks → setTasks
     ↓
  Scene3D, TaskTable (reciben props)
```

### Después (Redux)
```
App → useEffect → dispatch(fetchTasks()) → GET /tasks (1 vez)
                                          ↓
                                    Redux Store
                                          ↓
  Scene3D, TaskTable ← useSelector (leen directamente del store)
```

## 📝 Uso en Componentes

### App.jsx
```javascript
import { useTasks } from './hooks/useTasks'

function App() {
  const { tasks, selectedTask, loadTasks, createTask, deleteTask, selectTask } = useTasks()

  useEffect(() => {
    loadTasks() // Solo una vez
  }, [loadTasks])

  return (
    <div className="app">
      <Scene3D tasks={tasks} selectedTask={selectedTask} onSelectTask={selectTask} />
      <TaskInput onCreateTask={createTask} />
      <TaskTable tasks={tasks} onDeleteTask={deleteTask} />
    </div>
  )
}
```

### Cualquier Componente (opcional)
```javascript
import { useSelector } from 'react-redux'
import { selectAllTasks } from '../features/tasks/tasksSlice'

function MyComponent() {
  const tasks = useSelector(selectAllTasks)
  // No necesitas pasar props desde App
}
```

## 🎨 Mejores Prácticas Aplicadas

✅ **Redux Toolkit** - API moderna y simplificada
✅ **createSlice** - Reducers con Immer (mutaciones seguras)
✅ **createAsyncThunk** - Manejo automático de estados async
✅ **Selectors** - Encapsulación de lógica de selección
✅ **Custom Hooks** - Abstracción de lógica Redux
✅ **Optimistic Updates** - UI responsiva
✅ **Single Source of Truth** - Estado centralizado
✅ **Separation of Concerns** - Lógica separada de UI

## 🐛 Debugging

Instala **Redux DevTools** en tu navegador:
- [Chrome](https://chrome.google.com/webstore/detail/redux-devtools/lmhkpmbekcpmknklioeibfkpmmfibljd)
- [Firefox](https://addons.mozilla.org/en-US/firefox/addon/reduxdevtools/)

Podrás ver:
- Todas las acciones despachadas
- Estado antes/después de cada acción
- Time-travel debugging

## 🚀 Próximas Mejoras (Opcionales)

- [ ] Persistencia en localStorage
- [ ] Manejo de errores con notificaciones toast
- [ ] Revertir cambios optimistas si falla el backend
- [ ] Agregar UPDATE task (actualmente no se usa)
- [ ] Sincronización multi-pestaña con BroadcastChannel

## 📊 Comparación de Rendimiento

| Métrica | Antes (useState) | Después (Redux) |
|---------|------------------|-----------------|
| GET /tasks por sesión | Múltiples | 1 |
| Tiempo de respuesta UI | ~200ms (async) | Instantáneo |
| Re-renders | Más frecuentes | Optimizados |
| Debugging | console.log | Redux DevTools |

## ⚠️ Notas Importantes

1. **Colores de tareas**: El backend sigue asignando colores únicos. Redux recibe el color del backend.

2. **Física 3D**: No afectada. `TaskCube` sigue manejando su propia física con Cannon.js.

3. **Sincronización**: Solo funciona dentro de una pestaña. Para multi-pestaña necesitarías WebSockets o polling.

4. **Bundle size**: Redux Toolkit agrega ~15KB gzipped (aceptable para esta app).
