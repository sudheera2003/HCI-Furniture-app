'use client'

import { useRef, useState, useMemo, useEffect } from "react"
import { useCursor, TransformControls } from "@react-three/drei"
import { useStore, FurnitureItem } from "@/store/useStore"
import { ThreeEvent, useThree } from "@react-three/fiber"
import { useGesture } from "@use-gesture/react"
import * as THREE from "three"

// Hierarchical Modeling

const ChairGeometry = ({ color }: { color: string }) => (
  <group>
    {/* Seat */}
    <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.6, 0.1, 0.6]} />
      <meshStandardMaterial color={color} />
    </mesh>
    {/* Backrest */}
    <mesh position={[0, 0.95, -0.25]} castShadow receiveShadow>
      <boxGeometry args={[0.6, 0.8, 0.1]} />
      <meshStandardMaterial color={color} />
    </mesh>
    {/* Legs */}
    <mesh position={[-0.25, 0.25, 0.25]} castShadow><cylinderGeometry args={[0.04, 0.03, 0.5]} /><meshStandardMaterial color="#333" /></mesh>
    <mesh position={[0.25, 0.25, 0.25]} castShadow><cylinderGeometry args={[0.04, 0.03, 0.5]} /><meshStandardMaterial color="#333" /></mesh>
    <mesh position={[-0.25, 0.25, -0.25]} castShadow><cylinderGeometry args={[0.04, 0.03, 0.5]} /><meshStandardMaterial color="#333" /></mesh>
    <mesh position={[0.25, 0.25, -0.25]} castShadow><cylinderGeometry args={[0.04, 0.03, 0.5]} /><meshStandardMaterial color="#333" /></mesh>
  </group>
)

const TableGeometry = ({ color }: { color: string }) => (
  <group>
    {/* Table Top */}
    <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.5, 0.1, 1]} />
      <meshStandardMaterial color={color} />
    </mesh>
    {/* Legs */}
    <mesh position={[-0.6, 0.375, 0.4]} castShadow><cylinderGeometry args={[0.05, 0.04, 0.75]} /><meshStandardMaterial color="#333" /></mesh>
    <mesh position={[0.6, 0.375, 0.4]} castShadow><cylinderGeometry args={[0.05, 0.04, 0.75]} /><meshStandardMaterial color="#333" /></mesh>
    <mesh position={[-0.6, 0.375, -0.4]} castShadow><cylinderGeometry args={[0.05, 0.04, 0.75]} /><meshStandardMaterial color="#333" /></mesh>
    <mesh position={[0.6, 0.375, -0.4]} castShadow><cylinderGeometry args={[0.05, 0.04, 0.75]} /><meshStandardMaterial color="#333" /></mesh>
  </group>
)

const BedGeometry = ({ color }: { color: string }) => (
  <group>
    {/* Mattress */}
    <mesh position={[0, 0.3, 0.1]} castShadow receiveShadow>
      <boxGeometry args={[1.4, 0.3, 2]} />
      <meshStandardMaterial color="#f0f0f0" />
    </mesh>
    {/* Headboard */}
    <mesh position={[0, 0.6, -0.95]} castShadow receiveShadow>
      <boxGeometry args={[1.6, 1, 0.1]} />
      <meshStandardMaterial color={color} />
    </mesh>
    {/* Frame */}
    <mesh position={[0, 0.1, 0.1]} receiveShadow>
      <boxGeometry args={[1.5, 0.2, 2.1]} />
      <meshStandardMaterial color="#333" />
    </mesh>
  </group>
)

// Main Component

interface Props {
  item: FurnitureItem;
}

export function Furniture({ item }: Props) {
  // Store Hooks
  const selectItem = useStore((state) => state.selectItem);
  const updateFurniture = useStore((state) => state.updateFurniture);
  const setDragging = useStore((state) => state.setDragging);
  const selectedId = useStore((state) => state.selectedId);
  const is2D = useStore((state) => state.is2D);
  const transformMode = useStore((state) => state.transformMode);
  const setZoomEnabled = useStore((state) => state.setZoomEnabled); // Needed for Scroll fix

  // Three.js Hooks
  const { camera, raycaster, size } = useThree();

  const isSelected = selectedId === item.id;
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHover] = useState(false);
  
  useCursor(hovered);
  const floorPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);

  // Prevent camera zoom when rotating using scroll
  
  useEffect(() => {
    // If hovering over an object in rotate mode, disable Zoom
    if (hovered && transformMode === 'rotate') {
      setZoomEnabled(false);
    } else {
      setZoomEnabled(true);
    }
    // Cleanup: Always re enable zoom when unmounting or state changes
    return () => setZoomEnabled(true);
  }, [hovered, transformMode, setZoomEnabled]);

  // Drag to Move, Scroll to Rotate
  
  const bind = useGesture(
    {
      // Drag
      onDrag: ({ active, event }) => {
        if (transformMode !== 'translate') return; // Only drag if in translate mode
        
        if (active) {
          setDragging(true); // Lock Camera rotation
          if (!isSelected) selectItem(item.id);

          // Raycast to floor
          const mouse = new THREE.Vector2(
            ((event as any).clientX / size.width) * 2 - 1,
            -((event as any).clientY / size.height) * 2 + 1
          );
          
          raycaster.setFromCamera(mouse, camera);
          const target = new THREE.Vector3();
          raycaster.ray.intersectPlane(floorPlane, target);

          if (target) {
            updateFurniture(item.id, { position: [target.x, 0, target.z] });
          }
        } else {
          setDragging(false); // Unlock Camera rotation
        }
      },

      // Rotate
      onWheel: ({ event, delta }) => {
        if (transformMode !== 'rotate') return; // Only wheel if in rotate mode
        if (!isSelected) return;
        
        // Rotate by 15 degrees (PI/12) per scroll tick
        const rotationAmount = delta[1] > 0 ? Math.PI / 12 : -Math.PI / 12;
        const newY = item.rotation[1] + rotationAmount;
        
        updateFurniture(item.id, {
          rotation: [item.rotation[0], newY, item.rotation[2]]
        });
      }
    },
    { 
      drag: { filterTaps: true },
      wheel: { eventOptions: { passive: false } } 
    }
  );

  return (
    <group>
      {/* Transform Gizmo */}
      {isSelected && !is2D && (
        <TransformControls
          object={groupRef}
          mode={transformMode}
          onDraggingChanged={(e: any) => setDragging(e.value)} 
          translationSnap={0.25} 
          rotationSnap={Math.PI / 4}
          onObjectChange={() => {
            if (groupRef.current) {
              const node = groupRef.current;
              updateFurniture(item.id, {
                position: [node.position.x, node.position.y, node.position.z],
                rotation: [node.rotation.x, node.rotation.y, node.rotation.z],
                scale: [node.scale.x, node.scale.y, node.scale.z],
              });
            }
          }}
        />
      )}

      {/* Object Mesh */}
      <group
        ref={groupRef}
        position={new THREE.Vector3(...item.position)}
        rotation={new THREE.Euler(...item.rotation)}
        scale={new THREE.Vector3(...item.scale)}
        {...(bind() as any)} 
        onClick={(e) => {
           e.stopPropagation();
           selectItem(item.id);
        }}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
      >
        {item.type === 'chair' && <ChairGeometry color={isSelected ? "#ff9900" : item.color} />}
        {item.type === 'table' && <TableGeometry color={isSelected ? "#ff9900" : item.color} />}
        {item.type === 'bed' && <BedGeometry color={isSelected ? "#ff9900" : item.color} />}
        
        {/* Invisible Hitbox for easier selection */}
        <mesh visible={false}>
            <boxGeometry args={[1.5, 1, 1.5]} />
        </mesh>
      </group>
    </group>
  );
}