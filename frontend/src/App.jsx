import { useEffect } from 'react'
import Scene3D from './components/Scene3D'
import TaskInput from './components/TaskInput'
import TaskTable from './components/TaskTable'
import { useTasks } from './hooks/useTasks'
import './App.css'

function App() {
  const { tasks, selectedTask, error, loadTasks, createTask, deleteTask, selectTask, clearError } = useTasks()

  useEffect(() => {
    // Limpiar errores persistidos al iniciar
    clearError()
    
    // Solo cargar del backend si no hay tareas en localStorage
    if (tasks.length === 0) {
      console.log('📡 Cargando tareas desde backend...')
      loadTasks()
    } else {
      console.log('💾 Tareas cargadas desde localStorage:', tasks.length)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Mostrar errores
  useEffect(() => {
    if (error) {
      alert(error)
      clearError()
    }
  }, [error, clearError])

  const handleCreateTask = (taskData) => {
    console.log('📝 App: handleCreateTask llamado', taskData)
    createTask(taskData)
  }

  return (
    <div className="app">
      <Scene3D
        tasks={tasks}
        selectedTask={selectedTask}
        onSelectTask={selectTask}
      />
      
      <TaskInput onCreateTask={handleCreateTask} />
      
      <TaskTable
        tasks={tasks}
        selectedTask={selectedTask}
        onSelectTask={selectTask}
        onDeleteTask={deleteTask}
      />
    </div>
  )
}

export default App
