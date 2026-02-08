import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import * as tasksAPI from '../../api/tasks'

const initialState = {
  items: [],
  selectedTask: null,
  loading: false,
  error: null,
  _deletedTaskBackup: null, // Para rollback de delete
}

// Async thunks
export const fetchTasks = createAsyncThunk(
  'tasks/fetchTasks',
  async () => {
    const response = await tasksAPI.getTasks()
    return response.tasks
  }
)

export const createTaskAsync = createAsyncThunk(
  'tasks/createTask',
  async (taskData, { rejectWithValue }) => {
    try {
      console.log('🚀 Redux: Creando tarea...', taskData)
      const response = await tasksAPI.createTask(taskData)
      console.log('✅ Redux: Tarea creada', response.task)
      return response.task
    } catch (error) {
      console.error('❌ Redux: Error al crear tarea', error)
      return rejectWithValue(error.message)
    }
  }
)

export const deleteTaskAsync = createAsyncThunk(
  'tasks/deleteTask',
  async (taskId, { rejectWithValue }) => {
    try {
      await tasksAPI.deleteTask(taskId)
      return taskId
    } catch (error) {
      return rejectWithValue(taskId)
    }
  }
)

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    selectTask: (state, action) => {
      state.selectedTask = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
    resetErrors: (state) => {
      state.error = null
      state._deletedTaskBackup = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch tasks
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false
        state.error = null
        state.items = action.payload
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
      // Create task
      .addCase(createTaskAsync.pending, (state, action) => {
        console.log('⏳ Redux: createTask pending')
        // Crear tarea temporal optimista
        const tempTask = {
          id: `temp-${Date.now()}`,
          title: action.meta.arg.title,
          description: action.meta.arg.description || '',
          color: '#cccccc',
          completed: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          _isTemp: true
        }
        state.items.push(tempTask)
      })
      .addCase(createTaskAsync.fulfilled, (state, action) => {
        console.log('✅ Redux: createTask fulfilled', action.payload)
        // Reemplazar tarea temporal con la real del backend
        state.items = state.items.filter(t => !t._isTemp)
        state.items.push(action.payload)
      })
      .addCase(createTaskAsync.rejected, (state, action) => {
        console.error('❌ Redux: createTask rejected', action.error)
        // Revertir: eliminar tarea temporal
        state.items = state.items.filter(t => !t._isTemp)
        state.error = 'Error al crear tarea. Verifica tu conexión.'
      })
      // Delete task
      .addCase(deleteTaskAsync.pending, (state, action) => {
        const taskId = action.meta.arg
        console.log('⏳ Redux: deleteTask pending', taskId)
        // Guardar backup de la tarea antes de eliminar
        const taskToDelete = state.items.find(t => t.id === taskId)
        if (taskToDelete) {
          state._deletedTaskBackup = taskToDelete
        }
        // Optimistic update: eliminar inmediatamente
        state.items = state.items.filter(t => t.id !== taskId)
        if (state.selectedTask?.id === taskId) {
          state.selectedTask = null
        }
      })
      .addCase(deleteTaskAsync.fulfilled, (state, action) => {
        console.log('✅ Redux: deleteTask fulfilled')
        // Limpiar backup
        state._deletedTaskBackup = null
      })
      .addCase(deleteTaskAsync.rejected, (state, action) => {
        console.error('❌ Redux: deleteTask rejected', action.error)
        // Revertir: restaurar tarea desde backup
        if (state._deletedTaskBackup) {
          state.items.push(state._deletedTaskBackup)
          state._deletedTaskBackup = null
        }
        state.error = 'Error al eliminar tarea. Verifica tu conexión.'
      })
  },
})

export const { selectTask, clearError, resetErrors } = tasksSlice.actions

// Selectors
export const selectAllTasks = (state) => state.tasks.items
export const selectSelectedTask = (state) => state.tasks.selectedTask
export const selectTasksLoading = (state) => state.tasks.loading
export const selectTasksError = (state) => state.tasks.error

export default tasksSlice.reducer
