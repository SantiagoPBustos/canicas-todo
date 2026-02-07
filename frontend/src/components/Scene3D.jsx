import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows } from '@react-three/drei'
import { Physics, useSphere as usePhysicsSphere, useTrimesh } from '@react-three/cannon'
import { useRef, useMemo } from 'react'
import * as THREE from 'three'
import GlassBottle from './GlassBottle'
import TaskCube from './TaskCube'
import './Scene3D.css'

function BowlPhysics() {
  // Crear geometría de hemisferio para física
  const geometry = useMemo(() => {
    const geo = new THREE.SphereGeometry(2.2, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.5)
    geo.scale(1, 1, 1)
    return geo
  }, [])
  
  const vertices = useMemo(() => {
    const pos = geometry.attributes.position.array
    return Array.from(pos)
  }, [geometry])
  
  const indices = useMemo(() => {
    return geometry.index ? Array.from(geometry.index.array) : []
  }, [geometry])
  
  const [ref] = useTrimesh(() => ({
    args: [vertices, indices],
    position: [0, -2, 0],
    rotation: [Math.PI, 0, 0],
    type: 'Static'
  }), useRef())
  
  return null
}



function Scene3D({ tasks, selectedTask }) {
  return (
    <div className="scene-container">
      <Canvas shadows dpr={[1, 1.5]} performance={{ min: 0.5 }} frameloop="demand">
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
        
        <Physics gravity={[0, -20, 0]} iterations={6} tolerance={0.01} broadphase="SAP">
          <BowlPhysics />
          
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
