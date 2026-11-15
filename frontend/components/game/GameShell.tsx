import type { ReactNode } from "react";
import SceneGate from "./SceneGate";
import type { SceneVariant } from "./MythScene";

export default function GameShell({
  scene,
  children,
}: {
  scene: SceneVariant | "none";
  children: ReactNode;
}) {
  return (
    <div className="myth-world">
      <div className="myth-sky" aria-hidden="true">
        <div className="myth-moon" />
        <div className="myth-fog" />
        <div className="myth-temple" />
        <div className="myth-runes" />
      </div>
      {scene === "none" ? null : (
        <div className={`scene-slot scene-slot-${scene}`}>
          <SceneGate variant={scene} />
        </div>
      )}
      <div className="myth-ui">{children}</div>
    </div>
  );
}
