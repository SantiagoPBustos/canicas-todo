import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import * as tasksAPI from '../../api/tasks'

const initialState = {
  items: [],
  selectedTask: null,
  loading: false,
  error: null,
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
  async (taskData) => {
    console.log('🚀 Redux: Creando tarea...', taskData)
    const response = await tasksAPI.createTask(taskData)
    console.log('✅ Redux: Tarea creada', response.task)
    return response.task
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
        state.items = action.payload
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
      // Create task
      .addCase(createTaskAsync.pending, (state) => {
        console.log('⏳ Redux: createTask pending')
      })
      .addCase(createTaskAsync.fulfilled, (state, action) => {
        console.log('✅ Redux: createTask fulfilled', action.payload)
        state.items.push(action.payload)
      })
      .addCase(createTaskAsync.rejected, (state, action) => {
        console.error('❌ Redux: createTask rejected', action.error)
        state.error = 'Error al crear tarea'
      })
      // Delete task
      .addCase(deleteTaskAsync.pending, (state, action) => {
        // Optimistic update
        state.items = state.items.filter(t => t.id !== action.meta.arg)
        if (state.selectedTask?.id === action.meta.arg) {
          state.selectedTask = null
        }
      })
      .addCase(deleteTaskAsync.rejected, (state, action) => {
        state.error = 'Error al eliminar tarea'
        // Revertir cambio optimista requeriría guardar backup
      })
  },
})

export const { selectTask, clearError } = tasksSlice.actions

// Selectors
export const selectAllTasks = (state) => state.tasks.items
export const selectSelectedTask = (state) => state.tasks.selectedTask
export const selectTasksLoading = (state) => state.tasks.loading
export const selectTasksError = (state) => state.tasks.error

export default tasksSlice.reducer
