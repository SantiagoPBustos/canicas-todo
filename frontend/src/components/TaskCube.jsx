import { useRef, useEffect, useState } from 'react'
import { useSphere } from '@react-three/cannon'
import { useFrame } from '@react-three/fiber'

let marbleCount = 0

function TaskCube({ task, isSelected }) {
  const radius = 0.3
  const [startY] = useState(() => {
    marbleCount++
    return 1.5 + (marbleCount * 0.5)
  })
  
  const [startPos] = useState(() => {
    const angle = Math.random() * Math.PI * 2
    const r = Math.random() * 0.3
    const y = 1.5 + (marbleCount * 0.5)
    return [
      Math.cos(angle) * r,
      y,
      Math.sin(angle) * r
    ]
  })
  
  const [ref, api] = useSphere(() => ({
    mass: 1,
    position: startPos,
    args: [radius],
    material: {
      friction: 0.8,
      restitution: 0.05
    }
  }))

  // Debug: log position every second
  useFrame((state) => {
    if (Math.floor(state.clock.elapsedTime) % 5 === 0 && ref.current) {
      console.log(`🎱 ${task.title} pos:`, ref.current.position.toArray().map(n => n.toFixed(2)))
    }
  })

  return (
    <mesh ref={ref} castShadow>
      <sphereGeometry args={[radius, 32, 32]} />
      <meshStandardMaterial
        color={task.color || '#ff6b6b'}
        emissive={task.color || '#ff6b6b'}
        emissiveIntensity={isSelected ? 0.9 : 0.4}
        roughness={0.2}
        metalness={0.7}
        transparent={task.completed}
        opacity={task.completed ? 0.5 : 1}
      />
    </mesh>
  )
}

export default TaskCube
