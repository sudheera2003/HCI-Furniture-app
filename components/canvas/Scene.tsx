"use client";

import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  PerspectiveCamera,
  OrthographicCamera,
  Environment,
  Grid,
} from "@react-three/drei";
import { useStore } from "@/store/useStore";
import { Room } from "./Room";
import { Furniture } from "./Furniture";
import { Suspense } from "react";

export default function Scene() {
  const is2D = useStore((state) => state.is2D);
  const isDragging = useStore((state) => state.isDragging)
  const isZoomEnabled = useStore((state) => state.isZoomEnabled)

  return (
    <div className="w-full h-full bg-slate-100 relative">
      <Canvas shadows dpr={[1, 2]} gl={{ preserveDrawingBuffer: true }}>
        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={1}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <Environment preset="city" />

        {/* Camera Logic */}
        {is2D ? (
          <OrthographicCamera
            makeDefault
            position={[0, 20, 0]}
            zoom={40}
            rotation={[-Math.PI / 2, 0, 0]}
          />
        ) : (
          <PerspectiveCamera makeDefault position={[5, 5, 5]} fov={50} />
        )}

        {/* Controls */}
        <OrbitControls
          enableRotate={!is2D && !isDragging} // Lock rotation in 2D mode and when dragging
          enableZoom={isZoomEnabled}
          maxPolarAngle={Math.PI / 2} // Don't go below the floor
          makeDefault
        />

        {/* The Content */}
        <Suspense fallback={null}>
          <Room />

          {/* Render all furniture items from the store */}
          {useStore((state) => state.furniture).map((item) => (
            <Furniture key={item.id} item={item} />
          ))}
        </Suspense>

        {/* Helper Grid for Layout */}
        <Grid
          infiniteGrid
          fadeDistance={30}
          sectionColor={is2D ? "#000000" : "#ffffff"}
          cellColor={is2D ? "#cccccc" : "#dddddd"}
        />
      </Canvas>

    </div>
  );
}
