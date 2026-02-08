import { useState, useEffect } from 'react'
import Scene3D from './components/Scene3D'
import TaskInput from './components/TaskInput'
import TaskTable from './components/TaskTable'
import { getTasks, createTask, updateTask, deleteTask } from './api/tasks'
import './App.css'

function App() {
  const [tasks, setTasks] = useState([])
  const [selectedTask, setSelectedTask] = useState(null)

  useEffect(() => {
    loadTasks()
  }, [])

  const loadTasks = async () => {
    try {
      const data = await getTasks()
      console.log('📊 Tareas cargadas:', data)
      setTasks(data.tasks || [])
    } catch (error) {
      console.error('Error loading tasks:', error)
    }
  }

  const handleCreateTask = async (taskData) => {
    try {
      const result = await createTask(taskData)
      setTasks([...tasks, result.task])
    } catch (error) {
      console.error('Error creating task:', error)
    }
  }

  const handleCompleteTask = async (id) => {
    try {
      const task = tasks.find(t => t.id === id)
      const result = await updateTask(id, { completed: !task.completed })
      setTasks(tasks.map(t => t.id === id ? result.task : t))
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  const handleDeleteTask = async (id) => {
    try {
      console.log('🗑️ Eliminando tarea:', id)
      await deleteTask(id)
      setTasks(tasks.filter(t => t.id !== id))
      if (selectedTask?.id === id) {
        setSelectedTask(null)
      }
      console.log('✅ Tarea eliminada')
    } catch (error) {
      console.error('❌ Error deleting task:', error)
    }
  }

  return (
    <div className="app">
      <Scene3D
        tasks={tasks}
        selectedTask={selectedTask}
        onSelectTask={setSelectedTask}
      />
      
      <TaskInput onCreateTask={handleCreateTask} />
      
      <TaskTable
        tasks={tasks}
        selectedTask={selectedTask}
        onSelectTask={setSelectedTask}
        onCompleteTask={handleCompleteTask}
        onDeleteTask={handleDeleteTask}
      />
    </div>
  )
}

export default App
