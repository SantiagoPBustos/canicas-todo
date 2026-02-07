import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows } from '@react-three/drei'
import { Physics, useSphere as usePhysicsSphere, usePlane } from '@react-three/cannon'
import { useRef } from 'react'
import GlassBottle from './GlassBottle'
import TaskCube from './TaskCube'
import './Scene3D.css'

function BowlPhysics() {
  // Esfera MUY abajo - solo el tope de la esfera forma el fondo del bowl
  const [ref] = usePhysicsSphere(() => ({
    args: [2.2],
    position: [0, -5.8, 0],
    type: 'Static'
  }), useRef())
  
  return null
}

function Ground() {
  // Plano base para detener las canicas
  const [ref] = usePlane(() => ({
    rotation: [-Math.PI / 2, 0, 0],
    position: [0, -5, 0],
    type: 'Static'
  }), useRef())
  
  return null
}

function Scene3D({ tasks, selectedTask }) {
  return (
    <div className="scene-container">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera
          makeDefault
          position={[5, 3, 7]}
          fov={50}
        />
        
        <OrbitControls
          enableZoom={true}
          minDistance={3}
          maxDistance={15}
          target={[0, -0.5, 0]}
          minPolarAngle={0}
          maxPolarAngle={Math.PI / 2.05}
        />
        
        <ambientLight intensity={0.9} />
        <directionalLight position={[8, 8, 5]} intensity={1.5} castShadow />
        <pointLight position={[-5, 5, -5]} intensity={0.8} color="#ffffff" />
        <hemisphereLight args={['#ffffff', '#444444', 0.6]} />
        
        <Environment preset="sunset" />
        <GlassBottle />
        
        <Physics gravity={[0, -9.8, 0]} iterations={20}>
          <BowlPhysics />
          <Ground />
          
          {tasks.map((task) => (
            <TaskCube
              key={task.id}
              task={task}
              isSelected={selectedTask?.id === task.id}
            />
          ))}
        </Physics>
        
        <ContactShadows position={[0, -4, 0]} opacity={0.5} scale={6} blur={2.5} />
      </Canvas>
    </div>
  )
}

export default Scene3D
