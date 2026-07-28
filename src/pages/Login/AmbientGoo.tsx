import { useEffect, useRef, useState, type RefObject } from "react";
import "./AmbientGoo.css";
import { useVelocityTrail } from "./useVelocityTrail";

const TRAIL_SIZE = 300;

interface AmbientGooProps {
  containerRef: RefObject<HTMLDivElement | null>;
}

function AmbientTrailDot({ x, y }: { x: number; y: number }) {
  const [shrunk, setShrunk] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShrunk(true), 16);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <span
      className="ambient-goo__dot"
      style={{
        left: x,
        top: y,
        width: shrunk ? 0 : TRAIL_SIZE,
        height: shrunk ? 0 : TRAIL_SIZE,
        marginLeft: shrunk ? 0 : -TRAIL_SIZE / 2,
        marginTop: shrunk ? 0 : -TRAIL_SIZE / 2,
      }}
    />
  );
}

// Mesmo rastro do carro (núcleo + satélites orbitando + trilha que fica pelo
// caminho), só que pintado direto como sombra cinza clara — cobre o painel
// inteiro, então funciona mesmo fora da área da ilustração do carro. Onde o
// carro está por cima (opaco), essa camada fica escondida atrás dele.
export function AmbientGoo({ containerRef }: AmbientGooProps) {
  const fieldRef = useRef<HTMLDivElement>(null);

  const { pointer, intensity, trail, handleMove, handleLeave } = useVelocityTrail({
    // menos sensível que o do carro (de propósito) — precisa de um movimento
    // mais rápido pra chegar no tamanho cheio, então fica menor na maior parte do tempo
    speedMin: 0.35,
    speedMax: 3.8,
    idleDelay: 130,
    speedSmoothing: 0.3,
    trailMinSpacing: 18,
    trailMaxPoints: 40,
    trailFadeMs: 5400,
    getLocalPoint: (clientX, clientY) => {
      const el = containerRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    },
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    function onMove(event: globalThis.MouseEvent) {
      handleMove(event.clientX, event.clientY);
    }
    function onLeave() {
      handleLeave();
    }

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef]);

  return (
    <div className="ambient-goo" aria-hidden="true">
      <div className="ambient-goo__field" ref={fieldRef}>
        {trail.map((point) => (
          <AmbientTrailDot key={point.id} x={point.x} y={point.y} />
        ))}
        <span
          className="ambient-goo__head"
          style={{
            transform: `translate(${pointer.x}px, ${pointer.y}px) scale(${intensity})`,
            transitionDuration: intensity > 0 ? "420ms" : "5400ms",
          }}
        >
          <span className="ambient-goo__core" />
          <span className="ambient-goo__satellite ambient-goo__satellite--1" />
          <span className="ambient-goo__satellite ambient-goo__satellite--2" />
          <span className="ambient-goo__satellite ambient-goo__satellite--3" />
          <span className="ambient-goo__satellite ambient-goo__satellite--4" />
        </span>
      </div>
    </div>
  );
}
