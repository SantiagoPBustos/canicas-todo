import { configureStore } from '@reduxjs/toolkit'
import tasksReducer from '../features/tasks/tasksSlice'

// Cargar estado desde localStorage
const loadState = () => {
  try {
    const serializedState = localStorage.getItem('reduxState')
    if (serializedState === null) {
      return undefined
    }
    return JSON.parse(serializedState)
  } catch (err) {
    return undefined
  }
}

// Guardar estado en localStorage
const saveState = (state) => {
  try {
    const serializedState = JSON.stringify(state)
    localStorage.setItem('reduxState', serializedState)
  } catch (err) {
    // Ignorar errores de escritura
  }
}

const preloadedState = loadState()

export const store = configureStore({
  reducer: {
    tasks: tasksReducer,
  },
  preloadedState,
})

// Guardar en localStorage cada vez que cambia el estado
store.subscribe(() => {
  saveState(store.getState())
})
