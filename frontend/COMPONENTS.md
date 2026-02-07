# Componentes React Faltantes

Copia cada archivo en su ubicación correspondiente.

## src/App.jsx

```jsx
import { useState, useEffect } from 'react'
import Scene3D from './components/Scene3D'
import TaskInput from './components/TaskInput'
import TaskControls from './components/TaskControls'
import { getTasks, createTask, updateTask, deleteTask } from './api/tasks'
import './App.css'

function App() {
  const [tasks, setTasks] = useState([])
  const [viewMode, setViewMode] = useState('overview')
  const [selectedTask, setSelectedTask] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadTasks()
  }, [])

  const loadTasks = async () => {
    try {
      setLoading(true)
      const data = await getTasks()
      setTasks(data.tasks || [])
    } catch (error) {
      console.error('Error loading tasks:', error)
    } finally {
      setLoading(false)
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

  const handleUpdateTask = async (id, updates) => {
    try {
      const result = await updateTask(id, updates)
      setTasks(tasks.map(t => t.id === id ? result.task : t))
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  const handleDeleteTask = async (id) => {
    try {
      await deleteTask(id)
      setTasks(tasks.filter(t => t.id !== id))
      setSelectedTask(null)
    } catch (error) {
      console.error('Error deleting task:', error)
    }
  }

  const handleTaskClick = (task) => {
    setSelectedTask(task)
    setViewMode('detail')
  }

  const handleBackToOverview = () => {
    setViewMode('overview')
    setSelectedTask(null)
  }

  return (
    <div className="app">
      <Scene3D
        tasks={tasks}
        viewMode={viewMode}
        selectedTask={selectedTask}
        onTaskClick={handleTaskClick}
        onTaskDrag={handleUpdateTask}
      />
      
      <TaskInput
        onCreateTask={handleCreateTask}
        disabled={loading}
      />
      
      <TaskControls
        viewMode={viewMode}
        selectedTask={selectedTask}
        onViewTasks={() => setViewMode('detail')}
        onBackToOverview={handleBackToOverview}
        onDeleteTask={handleDeleteTask}
        onCompleteTask={(id) => handleUpdateTask(id, { completed: true })}
      />
    </div>
  )
}

export default App
```

## src/components/Scene3D.jsx

```jsx
import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import GlassBottle from './GlassBottle'
import TaskCube from './TaskCube'
import './Scene3D.css'

function Scene3D({ tasks, viewMode, selectedTask, onTaskClick, onTaskDrag }) {
  return (
    <div className="scene-container">
      <Canvas>
        <PerspectiveCamera
          makeDefault
          position={viewMode === 'overview' ? [0, 0, 10] : [0, 0, 5]}
          fov={75}
        />
        
        <OrbitControls
          enableZoom={true}
          enablePan={false}
          minDistance={3}
          maxDistance={15}
        />
        
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <pointLight position={[-10, -10, -5]} intensity={0.5} />
        
        <GlassBottle />
        
        {tasks.map((task) => (
          <TaskCube
            key={task.id}
            task={task}
            isSelected={selectedTask?.id === task.id}
            onClick={() => onTaskClick(task)}
            onDrag={(position) => onTaskDrag(task.id, { position })}
          />
        ))}
      </Canvas>
    </div>
  )
}

export default Scene3D
```

## src/components/Scene3D.css

```css
.scene-container {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}
```

## src/components/GlassBottle.jsx

```jsx
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

function GlassBottle() {
  const bottleRef = useRef()
  
  useFrame((state) => {
    if (bottleRef.current) {
      bottleRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.1
    }
  })

  return (
    <group ref={bottleRef}>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[2, 2, 6, 32]} />
        <meshPhysicalMaterial
          color="#88ccff"
          transparent
          opacity={0.2}
          roughness={0.1}
          metalness={0.1}
          transmission={0.9}
          thickness={0.5}
        />
      </mesh>
      
      <mesh position={[0, 3.5, 0]}>
        <cylinderGeometry args={[0.5, 0.8, 1, 32]} />
        <meshPhysicalMaterial
          color="#88ccff"
          transparent
          opacity={0.2}
          roughness={0.1}
          metalness={0.1}
          transmission={0.9}
          thickness={0.5}
        />
      </mesh>
      
      <gridHelper args={[4, 10, '#ffffff', '#ffffff']} position={[0, -3, 0]} />
    </group>
  )
}

export default GlassBottle
```

## src/components/TaskCube.jsx

```jsx
import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'

function TaskCube({ task, isSelected, onClick, onDrag }) {
  const meshRef = useRef()
  const [hovered, setHovered] = useState(false)

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = task.position.y + Math.sin(state.clock.elapsedTime + task.position.x) * 0.1
      
      if (isSelected) {
        meshRef.current.rotation.y += 0.02
      }
    }
  })

  return (
    <group
      position={[task.position.x, task.position.y, task.position.z]}
      ref={meshRef}
    >
      <mesh
        onClick={onClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[0.8, 0.8, 0.8]} />
        <meshStandardMaterial
          color={task.color || '#3498db'}
          transparent
          opacity={task.completed ? 0.5 : 0.9}
          emissive={isSelected || hovered ? task.color : '#000000'}
          emissiveIntensity={isSelected || hovered ? 0.3 : 0}
        />
      </mesh>
      
      <Text
        position={[0, 0.6, 0]}
        fontSize={0.15}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {task.title.substring(0, 10)}
      </Text>
    </group>
  )
}

export default TaskCube
```

## src/components/TaskInput.jsx

```jsx
import { useState } from 'react'
import './TaskInput.css'

const COLORS = ['#3498db', '#e74c3c', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c']

function TaskInput({ onCreateTask, disabled }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) return

    const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)]
    const randomPosition = {
      x: (Math.random() - 0.5) * 3,
      y: Math.random() * 2,
      z: (Math.random() - 0.5) * 3
    }

    onCreateTask({
      title: title.trim(),
      description: description.trim(),
      color: randomColor,
      position: randomPosition
    })

    setTitle('')
    setDescription('')
    setIsExpanded(false)
  }

  return (
    <div className={`task-input ${isExpanded ? 'expanded' : ''}`}>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Nueva tarea..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={() => setIsExpanded(true)}
          disabled={disabled}
          maxLength={50}
        />
        
        {isExpanded && (
          <>
            <textarea
              placeholder="Descripción (opcional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={disabled}
              maxLength={200}
            />
            <div className="button-group">
              <button type="submit" disabled={disabled || !title.trim()}>
                Crear
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsExpanded(false)
                  setTitle('')
                  setDescription('')
                }}
                disabled={disabled}
              >
                Cancelar
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  )
}

export default TaskInput
```

## src/components/TaskInput.css

```css
.task-input {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 15px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  min-width: 300px;
}

.task-input.expanded {
  min-width: 400px;
}

.task-input form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.task-input input,
.task-input textarea {
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
  transition: border-color 0.2s;
}

.task-input input:focus,
.task-input textarea:focus {
  outline: none;
  border-color: #667eea;
}

.task-input textarea {
  resize: vertical;
  min-height: 60px;
}

.button-group {
  display: flex;
  gap: 10px;
}

.task-input button {
  flex: 1;
  padding: 10px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.task-input button[type="submit"] {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.task-input button[type="submit"]:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.task-input button[type="button"] {
  background: #f5f5f5;
  color: #666;
}

.task-input button[type="button"]:hover:not(:disabled) {
  background: #e0e0e0;
}

.task-input button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
```

## src/components/TaskControls.jsx

```jsx
import './TaskControls.css'

function TaskControls({
  viewMode,
  selectedTask,
  onViewTasks,
  onBackToOverview,
  onDeleteTask,
  onCompleteTask
}) {
  return (
    <div className="task-controls">
      {viewMode === 'overview' ? (
        <button className="control-btn primary" onClick={onViewTasks}>
          📋 Ver Tareas
        </button>
      ) : (
        <button className="control-btn" onClick={onBackToOverview}>
          ← Volver
        </button>
      )}

      {selectedTask && (
        <div className="selected-task-info">
          <h3>{selectedTask.title}</h3>
          {selectedTask.description && <p>{selectedTask.description}</p>}
          
          <div className="task-actions">
            {!selectedTask.completed && (
              <button
                className="control-btn success"
                onClick={() => onCompleteTask(selectedTask.id)}
              >
                ✓ Completar
              </button>
            )}
            <button
              className="control-btn danger"
              onClick={() => onDeleteTask(selectedTask.id)}
            >
              💥 Eliminar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default TaskControls
```

## src/components/TaskControls.css

```css
.task-controls {
  position: fixed;
  bottom: 30px;
  right: 30px;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  gap: 15px;
  align-items: flex-end;
}

.control-btn {
  padding: 12px 24px;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.control-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

.control-btn.primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.control-btn.success {
  background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%);
  color: white;
}

.control-btn.danger {
  background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
  color: white;
}

.selected-task-info {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  max-width: 300px;
}

.selected-task-info h3 {
  margin: 0 0 10px 0;
  color: #333;
  font-size: 18px;
}

.selected-task-info p {
  margin: 0 0 15px 0;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
}

.task-actions {
  display: flex;
  gap: 10px;
}

.task-actions .control-btn {
  flex: 1;
  padding: 10px 16px;
  font-size: 13px;
}
```
