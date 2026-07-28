import { useEffect, useRef, useState } from "react";

export interface Point {
  x: number;
  y: number;
}

export interface TrailPoint extends Point {
  id: number;
}

interface VelocityTrailOptions {
  speedMin: number;
  speedMax: number;
  idleDelay: number;
  speedSmoothing: number;
  trailMinSpacing: number;
  trailMaxPoints: number;
  trailFadeMs: number;
  // converte coordenadas de tela (clientX/clientY) pro sistema de coordenadas
  // local de quem está usando o hook (svg viewBox, ou px relativo a um container)
  getLocalPoint: (clientX: number, clientY: number) => Point | null;
}

/** Rastreia a velocidade do cursor e mantém um rastro de pontos que somem
 * sozinhos, devagar, com o tempo — a mesma mecânica usada tanto pra revelar a
 * foto do carro quanto pra sombra ambiente no resto do painel. */
export function useVelocityTrail(opts: VelocityTrailOptions) {
  const lastMoveRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const lastTrailPointRef = useRef<Point | null>(null);
  const smoothedSpeedRef = useRef(0);
  const idleTimerRef = useRef<number | undefined>(undefined);
  const nextTrailIdRef = useRef(0);

  const [pointer, setPointer] = useState<Point>({ x: 0, y: 0 });
  const [intensity, setIntensity] = useState(0);
  const [trail, setTrail] = useState<TrailPoint[]>([]);

  useEffect(() => () => window.clearTimeout(idleTimerRef.current), []);

  function scheduleIdle() {
    window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => setIntensity(0), opts.idleDelay);
  }

  function addTrailPoint(x: number, y: number) {
    const last = lastTrailPointRef.current;
    if (last && Math.hypot(x - last.x, y - last.y) < opts.trailMinSpacing) return;
    lastTrailPointRef.current = { x, y };

    const id = nextTrailIdRef.current++;
    setTrail((prev) => {
      const next = [...prev, { id, x, y }];
      return next.length > opts.trailMaxPoints ? next.slice(next.length - opts.trailMaxPoints) : next;
    });
    window.setTimeout(() => {
      setTrail((prev) => prev.filter((point) => point.id !== id));
    }, opts.trailFadeMs + 200);
  }

  function handleMove(clientX: number, clientY: number) {
    const local = opts.getLocalPoint(clientX, clientY);
    if (!local) return;

    const now = performance.now();
    const last = lastMoveRef.current;
    let rawSpeed = 0;
    if (last) {
      const dt = Math.max(now - last.t, 1);
      const dist = Math.hypot(local.x - last.x, local.y - last.y);
      rawSpeed = dist / dt;
    }
    lastMoveRef.current = { x: local.x, y: local.y, t: now };

    // média móvel em vez do valor bruto por evento — evita saltos entre
    // amostras ruidosas e deixa o acompanhamento mais fluido
    smoothedSpeedRef.current += (rawSpeed - smoothedSpeedRef.current) * opts.speedSmoothing;

    setPointer({ x: local.x, y: local.y });
    setIntensity(
      Math.min(1, Math.max(0, (smoothedSpeedRef.current - opts.speedMin) / (opts.speedMax - opts.speedMin))),
    );
    addTrailPoint(local.x, local.y);
    scheduleIdle();
  }

  function handleLeave() {
    window.clearTimeout(idleTimerRef.current);
    lastMoveRef.current = null;
    lastTrailPointRef.current = null;
    smoothedSpeedRef.current = 0;
    setIntensity(0);
  }

  return { pointer, intensity, trail, handleMove, handleLeave };
}
