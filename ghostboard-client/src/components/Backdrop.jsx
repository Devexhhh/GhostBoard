import { useSyncExternalStore } from "react";
import LightRays from "./reactbits/LightRays";
import Noise from "./reactbits/Noise";
import { Particles } from "./magicui/Particles";

const reducedQuery = "(prefers-reduced-motion: reduce)";
const subscribe = (cb) => {
  const mq = window.matchMedia(reducedQuery);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getReduced = () => window.matchMedia(reducedQuery).matches;

// The page backdrop: violet lamplight falling on the board from above, with
// motes drifting slowly upward through it, and paper grain over everything.
export default function Backdrop() {
  const reduced = useSyncExternalStore(subscribe, getReduced, () => true);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <LightRays
        className="absolute inset-0"
        raysOrigin="top-center"
        raysColor="#c4a8ff"
        raysSpeed={0.6}
        lightSpread={0.9}
        rayLength={2.4}
        fadeDistance={1.4}
        saturation={1}
        intensity={1.25}
        haze={0.35}
        glow={0.5}
        followMouse={false}
        cursorShadow={false}
        clickPulse={false}
        noiseAmount={0.05}
        opacity={0.9}
        maxDevicePixelRatio={1.5}
      />
      {!reduced && (
        <Particles
          className="absolute inset-0"
          quantity={70}
          staticity={60}
          ease={70}
          size={0.5}
          color="#d9c9ff"
          vy={-0.08}
        />
      )}
      {/* Darken the bottom so the board's notes keep their contrast */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent from-40% to-night/85" />
      <Noise opacity={0.07} fps={0} blendMode="overlay" className="absolute inset-0" />
    </div>
  );
}
