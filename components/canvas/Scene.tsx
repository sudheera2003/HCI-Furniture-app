"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  PerspectiveCamera,
  OrthographicCamera,
  Environment,
  Grid,
} from "@react-three/drei";
import { useStore } from "@/store/useStore";

// Components
import { Furniture } from "./Furniture";
import Wall from "./Wall";
import Door from "./Door"; // <--- Import the new Door component

export default function Scene() {
  // Get all necessary state from the store
  const { 
    room, 
    walls, 
    doors, // <--- Get doors from store
    furniture, 
    is2D, 
    isDragging, 
    isZoomEnabled,
    selectItem 
  } = useStore();

  return (
    <div className="w-full h-full bg-slate-100 relative">
      <Canvas shadows dpr={[1, 2]} gl={{ preserveDrawingBuffer: true }}>
        
        {/* --- LIGHTING --- */}
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={1}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <Environment preset="city" />

        {/* --- CONTENT --- */}
        <Suspense fallback={null}>
          
          {/* 1. THE FLOOR (Dynamic Size based on Room Dimensions) */}
          <mesh 
            rotation={[-Math.PI / 2, 0, 0]} 
            position={[0, -0.01, 0]} // Slight offset to avoid z-fighting with grid
            receiveShadow
            onClick={(e) => {
              e.stopPropagation();
              selectItem(null); // Clicking floor deselects items
            }}
          >
            <planeGeometry args={[room.width, room.length]} />
            <meshStandardMaterial color={room.floorColor} />
          </mesh>

          {/* 2. CUSTOM WALLS */}
          {walls.map((wall) => (
            <Wall key={wall.id} item={wall} />
          ))}

          {/* 3. DOORS (New Loop) */}
          {doors.map((door) => (
            <Door key={door.id} item={door} />
          ))}

          {/* 4. FURNITURE */}
          {furniture.map((item) => (
            <Furniture key={item.id} item={item} />
          ))}

        </Suspense>

        {/* --- HELPERS --- */}
        <Grid
          args={[room.width, room.length]} // Grid matches floor size
          infiniteGrid
          fadeDistance={30}
          sectionColor={is2D ? "#000000" : "#ffffff"}
          cellColor={is2D ? "#cccccc" : "#dddddd"}
        />

        {/* --- CAMERAS --- */}
        {is2D ? (
          <OrthographicCamera
            makeDefault
            position={[0, 20, 0]}
            zoom={40}
            rotation={[-Math.PI / 2, 0, 0]}
          />
        ) : (
          <PerspectiveCamera makeDefault position={[5, 10, 10]} fov={50} />
        )}

        {/* --- CONTROLS --- */}
        <OrbitControls
          makeDefault
          enableRotate={!is2D && !isDragging} // Lock rotation when dragging or in 2D
          enableZoom={isZoomEnabled}
          maxPolarAngle={Math.PI / 2} // Prevent camera from going under the floor
          minDistance={2}
          maxDistance={50}
        />
      </Canvas>
    </div>
  );
}