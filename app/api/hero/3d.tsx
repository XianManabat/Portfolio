"use client";

import { Component, Suspense, useRef, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Bounds, Center, useGLTF } from "@react-three/drei";
import type { Group } from "three";

// if the model can't load, show no 3d instead of crashing the whole page
class HideOnError extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const ref = useRef<Group>(null);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.2;
  });

  return (
    <group ref={ref}>
      <Center>
        <primitive object={scene} />
      </Center>
    </group>
  );
}

// url is empty until /api/hero answers, or when no model is uploaded yet
// position: behind the whole page by default, almost black at night so the text over it stays readable;
// /nimda passes "absolute" to keep it inside a box
export default function Hero3D({ url, position = "fixed -z-10 dark:[&_canvas]:brightness-[0.12]" }: { url: string; position?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none inset-0 bg-white dark:bg-[#0B0B0B] ${position}`}>
      {url && (
        <HideOnError>
          <Canvas>
            <ambientLight intensity={1} />
            <directionalLight position={[5, 5, 5]} intensity={2} />
            <Suspense fallback={null}>
              <Bounds fit clip observe>
                <Model url={url} />
              </Bounds>
            </Suspense>
          </Canvas>
        </HideOnError>
      )}
    </div>
  );
}
