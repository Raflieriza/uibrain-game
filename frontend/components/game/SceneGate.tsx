import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import type { SceneVariant } from "./MythScene";

const MythScene = lazy(() => import("./MythScene"));

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export default function SceneGate({ variant }: { variant: SceneVariant }) {
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setWebgl(webglAvailable());
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  if (!webgl) return null;

  return (
    <SceneBoundary>
      <Suspense fallback={null}>
        <MythScene variant={variant} reduced={reduced} />
      </Suspense>
    </SceneBoundary>
  );
}
