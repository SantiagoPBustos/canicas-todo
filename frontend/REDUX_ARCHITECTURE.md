# 🏗️ Arquitectura Redux - Canicas Todo

## 📐 Diagrama de Flujo

```
┌─────────────────────────────────────────────────────────────────┐
│                         REACT APP                               │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    main.jsx                              │  │
│  │  <Provider store={store}>                                │  │
│  │    <App />                                               │  │
│  │  </Provider>                                             │  │
│  └──────────────────────────────────────────────────────────┘  │
│                            │                                    │
│                            ▼                                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                     App.jsx                              │  │
│  │                                                          │  │
│  │  const { tasks, createTask, deleteTask } = useTasks()   │  │
│  │                                                          │  │
│  │  useEffect(() => loadTasks(), [])  ← Solo 1 vez         │  │
│  └──────────────────────────────────────────────────────────┘  │
│                            │                                    │
│                            ▼                                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              hooks/useTasks.js                           │  │
│  │                                                          │  │
│  │  - useSelector(selectAllTasks)                          │  │
│  │  - useDispatch()                                        │  │
│  │  - Encapsula lógica Redux                              │  │
│  └──────────────────────────────────────────────────────────┘  │
│                            │                                    │
└────────────────────────────┼────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      REDUX STORE                                │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                  app/store.js                            │  │
│  │                                                          │  │
│  │  configureStore({                                       │  │
│  │    reducer: {                                           │  │
│  │      tasks: tasksReducer                                │  │
│  │    }                                                    │  │
│  │  })                                                     │  │
│  └──────────────────────────────────────────────────────────┘  │
│                            │                                    │
│                            ▼                                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │           features/tasks/tasksSlice.js                   │  │
│  │                                                          │  │
│  │  State: {                                               │  │
│  │    items: [],                                           │  │
│  │    selectedTask: null,                                  │  │
│  │    loading: false,                                      │  │
│  │    error: null                                          │  │
│  │  }                                                      │  │
│  │                                                          │  │
│  │  Reducers:                                              │  │
│  │    - selectTask                                         │  │
│  │    - clearError                                         │  │
│  │                                                          │  │
│  │  Async Thunks:                                          │  │
│  │    - fetchTasks        → GET /tasks                     │  │
│  │    - createTaskAsync   → POST /tasks                    │  │
│  │    - deleteTaskAsync   → DELETE /tasks/:id              │  │
│  │                                                          │  │
│  │  Selectors:                                             │  │
│  │    - selectAllTasks                                     │  │
│  │    - selectSelectedTask                                 │  │
│  │    - selectTasksLoading                                 │  │
│  │    - selectTasksError                                   │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND API                                │
│                                                                 │
│  GET    /tasks          → Lista todas las tareas               │
│  POST   /tasks          → Crea nueva tarea                     │
│  DELETE /tasks/:id      → Elimina tarea                        │
│                                                                 │
│  DynamoDB Local (Docker) o AWS DynamoDB (Producción)           │
└─────────────────────────────────────────────────────────────────┘
```

## 🔄 Flujo de Acciones

### 1. Carga Inicial (Solo 1 vez)

```
Usuario abre app
       ↓
App.jsx: useEffect(() => loadTasks())
       ↓
useTasks: dispatch(fetchTasks())
       ↓
tasksSlice: fetchTasks.pending
       ↓
State: { loading: true }
       ↓
API: GET /tasks
       ↓
tasksSlice: fetchTasks.fulfilled
       ↓
State: { items: [...tasks], loading: false }
       ↓
Componentes re-renderizan con tareas
       ↓
Canicas aparecen en el bowl 3D
```

### 2. Crear Tarea

```
Usuario escribe título y presiona "Crear"
       ↓
TaskInput: onCreateTask({ title: "..." })
       ↓
useTasks: dispatch(createTaskAsync(data))
       ↓
tasksSlice: createTaskAsync.pending
       ↓
API: POST /tasks (en segundo plano)
       ↓
Backend asigna color único
       ↓
tasksSlice: createTaskAsync.fulfilled
       ↓
State: { items: [...items, newTask] }
       ↓
Nueva canica aparece y cae al bowl
```

### 3. Eliminar Tarea (Optimistic Update)

```
Usuario hace click en ✕
       ↓
TaskTable: onDeleteTask(taskId)
       ↓
useTasks: dispatch(deleteTaskAsync(taskId))
       ↓
tasksSlice: deleteTaskAsync.pending
       ↓
State: { items: items.filter(t => t.id !== taskId) }  ← Inmediato!
       ↓
Canica desaparece de la UI (instantáneo)
       ↓
API: DELETE /tasks/:id (en segundo plano)
       ↓
Si éxito: deleteTaskAsync.fulfilled
Si falla: deleteTaskAsync.rejected → mostrar error
```

### 4. Seleccionar Tarea

```
Usuario hace click en canica
       ↓
Scene3D: onSelectTask(task)
       ↓
useTasks: dispatch(selectTask(task))
       ↓
tasksSlice: selectTask reducer
       ↓
State: { selectedTask: task }
       ↓
Canica brilla con emissive intensity
TaskTable resalta la fila
```

## 📦 Estructura de Estado

```javascript
{
  tasks: {
    items: [
      {
        id: "uuid-1",
        title: "Comprar leche",
        description: "",
        color: "#ff6b6b",
        completed: false,
        createdAt: "2026-02-07T...",
        updatedAt: "2026-02-07T..."
      },
      // ... más tareas
    ],
    selectedTask: {
      id: "uuid-1",
      title: "Comprar leche",
      // ... tarea completa
    },
    loading: false,
    error: null
  }
}
```

## 🎯 Componentes y Redux

### App.jsx
```javascript
const { tasks, selectedTask, loadTasks, createTask, deleteTask, selectTask } = useTasks()
```
- **Lee**: `tasks`, `selectedTask`
- **Despacha**: `loadTasks`, `createTask`, `deleteTask`, `selectTask`

### Scene3D.jsx
```javascript
// Recibe props de App
<Scene3D tasks={tasks} selectedTask={selectedTask} onSelectTask={selectTask} />
```
- **Renderiza**: Canicas 3D con física
- **Interacción**: Click → `onSelectTask(task)`

### TaskTable.jsx
```javascript
// Recibe props de App
<TaskTable tasks={tasks} selectedTask={selectedTask} onDeleteTask={deleteTask} />
```
- **Renderiza**: Lista de tareas
- **Interacción**: Click ✕ → `onDeleteTask(taskId)`

### TaskInput.jsx
```javascript
// Recibe props de App
<TaskInput onCreateTask={createTask} />
```
- **Renderiza**: Formulario
- **Interacción**: Submit → `onCreateTask({ title })`

## 🔧 Mejores Prácticas Aplicadas

### ✅ 1. Slice Pattern
```javascript
// Un slice por feature
features/tasks/tasksSlice.js
```

### ✅ 2. Async Thunks
```javascript
// Manejo automático de pending/fulfilled/rejected
export const fetchTasks = createAsyncThunk('tasks/fetchTasks', async () => {
  const response = await tasksAPI.getTasks()
  return response.tasks
})
```

### ✅ 3. Selectors
```javascript
// Encapsular lógica de selección
export const selectAllTasks = (state) => state.tasks.items
```

### ✅ 4. Custom Hooks
```javascript
// Abstracción de lógica Redux
export const useTasks = () => {
  const dispatch = useDispatch()
  const tasks = useSelector(selectAllTasks)
  return { tasks, createTask: (data) => dispatch(createTaskAsync(data)) }
}
```

### ✅ 5. Immutability con Immer
```javascript
// "Mutaciones" seguras gracias a Immer
reducers: {
  selectTask: (state, action) => {
    state.selectedTask = action.payload  // ¡Parece mutación pero no lo es!
  }
}
```

### ✅ 6. Optimistic Updates
```javascript
// UI actualiza antes de confirmar con backend
.addCase(deleteTaskAsync.pending, (state, action) => {
  state.items = state.items.filter(t => t.id !== action.meta.arg)
})
```

## 🐛 Debugging con Redux DevTools

### Instalar extensión:
- Chrome: https://chrome.google.com/webstore/detail/redux-devtools/lmhkpmbekcpmknklioeibfkpmmfibljd
- Firefox: https://addons.mozilla.org/en-US/firefox/addon/reduxdevtools/

### Funcionalidades:
- ✅ Ver todas las acciones despachadas
- ✅ Inspeccionar estado antes/después
- ✅ Time-travel debugging (viajar en el tiempo)
- ✅ Exportar/importar estado
- ✅ Grabar y reproducir sesiones

### Ejemplo de acciones en DevTools:
```
tasks/fetchTasks/pending
tasks/fetchTasks/fulfilled
tasks/createTask/pending
tasks/createTask/fulfilled
tasks/selectTask
tasks/deleteTask/pending
tasks/deleteTask/fulfilled
```

## 📈 Escalabilidad

### Agregar nuevas features:
```
features/
├── tasks/
│   └── tasksSlice.js
├── users/              ← Nueva feature
│   └── usersSlice.js
└── settings/           ← Nueva feature
    └── settingsSlice.js
```

### Agregar al store:
```javascript
export const store = configureStore({
  reducer: {
    tasks: tasksReducer,
    users: usersReducer,      // ← Nuevo
    settings: settingsReducer  // ← Nuevo
  },
})
```

## 🎉 Beneficios Obtenidos

✅ **Performance**: 1 GET vs múltiples
✅ **UX**: UI instantánea con optimistic updates
✅ **Mantenibilidad**: Código organizado por features
✅ **Debugging**: Redux DevTools
✅ **Escalabilidad**: Fácil agregar nuevas features
✅ **Testing**: Estado predecible y testeable
✅ **Type Safety**: Compatible con TypeScript (futuro)

---

**Arquitectura implementada siguiendo las mejores prácticas de Redux Toolkit 2026** 🚀
