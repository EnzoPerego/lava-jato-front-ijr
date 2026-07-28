import { useEffect, useRef, useState, type MouseEvent } from "react";
import carBlueprint from "../../assets/defarc.png";
import carPhoto from "../../assets/def2026.png";
import "./CarRevealHero.css";

// viewBox = tamanho nativo do blueprint. A foto real foi escalada/posicionada
// (medido a partir do bounding box do carro em cada imagem) pra alinhar com
// o desenho por baixo, então o "blob" revela o carro de verdade no lugar certo.
const VIEW_W = 1774;
const VIEW_H = 887;
const PHOTO_X = -107;
const PHOTO_Y = -154;
const PHOTO_W = 1921;
const PHOTO_H = 1279;

const CORE_RADIUS = 215;

// velocidade do cursor (unidades do viewBox por ms) que mapeia pra intensidade 0→1:
// abaixo de SPEED_MIN o mouse "parado" não mostra nada; a partir de SPEED_MAX já
// mostra no tamanho cheio. Quanto mais rápido o mouse se move, maior a mancha.
const SPEED_MIN = 0.1;
const SPEED_MAX = 1.6;
// se não chegar nenhum novo movimento nesse tempo, considera que parou
const IDLE_DELAY = 130;
// suavização da velocidade (média móvel) — mais baixo = mais fluido/com mais "inércia"
const SPEED_SMOOTHING = 0.3;

// rastro: a cada tanto de distância percorrida, deixa uma mancha própria no
// caminho, que funde com as outras (mesmo filtro goo) e encolhe sozinha, bem devagar
const TRAIL_MIN_SPACING = 16;
const TRAIL_MAX_POINTS = 40;
const TRAIL_RADIUS = 150;
const TRAIL_FADE_MS = 5400;

interface TrailPoint {
  id: number;
  x: number;
  y: number;
}

function TrailBlob({ x, y }: { x: number; y: number }) {
  const [shrunk, setShrunk] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShrunk(true), 16);
    return () => window.clearTimeout(timer);
  }, []);

  return <circle className="car-reveal__trail" cx={x} cy={y} r={shrunk ? 0 : TRAIL_RADIUS} fill="black" />;
}

export function CarRevealHero() {
  const svgRef = useRef<SVGSVGElement>(null);
  const lastMoveRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const lastTrailPointRef = useRef<{ x: number; y: number } | null>(null);
  const smoothedSpeedRef = useRef(0);
  const idleTimerRef = useRef<number | undefined>(undefined);
  const nextTrailIdRef = useRef(0);

  const [pointer, setPointer] = useState({ x: VIEW_W / 2, y: VIEW_H / 2 });
  const [intensity, setIntensity] = useState(0);
  const [trail, setTrail] = useState<TrailPoint[]>([]);

  useEffect(() => () => window.clearTimeout(idleTimerRef.current), []);

  function scheduleIdle() {
    window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => setIntensity(0), IDLE_DELAY);
  }

  function addTrailPoint(x: number, y: number) {
    const last = lastTrailPointRef.current;
    if (last && Math.hypot(x - last.x, y - last.y) < TRAIL_MIN_SPACING) return;
    lastTrailPointRef.current = { x, y };

    const id = nextTrailIdRef.current++;
    setTrail((prev) => {
      const next = [...prev, { id, x, y }];
      return next.length > TRAIL_MAX_POINTS ? next.slice(next.length - TRAIL_MAX_POINTS) : next;
    });
    window.setTimeout(() => {
      setTrail((prev) => prev.filter((point) => point.id !== id));
    }, TRAIL_FADE_MS + 200);
  }

  function handleMove(event: MouseEvent<SVGSVGElement>) {
    const svg = svgRef.current;
    if (!svg) return;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const local = point.matrixTransform(ctm.inverse());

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
    // amostras ruidosas e deixa o crescimento/acompanhamento mais fluido
    smoothedSpeedRef.current += (rawSpeed - smoothedSpeedRef.current) * SPEED_SMOOTHING;

    setPointer({ x: local.x, y: local.y });
    setIntensity(
      Math.min(1, Math.max(0, (smoothedSpeedRef.current - SPEED_MIN) / (SPEED_MAX - SPEED_MIN))),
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

  return (
    <svg
      ref={svgRef}
      className="car-reveal"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      role="img"
      aria-label="Ilustração de um veículo — mexa o mouse sobre ele para revelar detalhes"
    >
      <defs>
        {/* filtro "goo": borra e depois endurece o alfa, então as bolhas se
            fundem/separam de forma orgânica em vez de ficarem como círculos soltos */}
        <filter id="carGoo" x="-90%" y="-90%" width="280%" height="280%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="25" result="blurred" />
          <feColorMatrix
            in="blurred"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"
          />
        </filter>
        <mask id="carHoleMask" maskUnits="userSpaceOnUse" x={0} y={0} width={VIEW_W} height={VIEW_H}>
          <rect x={0} y={0} width={VIEW_W} height={VIEW_H} fill="white" />
          <g filter="url(#carGoo)">
            {trail.map((point) => (
              <TrailBlob key={point.id} x={point.x} y={point.y} />
            ))}
            <g
              className="car-reveal__blob"
              style={{
                transform: `translate(${pointer.x}px, ${pointer.y}px) scale(${intensity})`,
                transitionDuration: intensity > 0 ? "420ms" : "5400ms",
              }}
            >
              <circle r={CORE_RADIUS} fill="black" />
              <circle className="car-reveal__satellite car-reveal__satellite--1" r={132} fill="black" />
              <circle className="car-reveal__satellite car-reveal__satellite--2" r={112} fill="black" />
              <circle className="car-reveal__satellite car-reveal__satellite--3" r={96} fill="black" />
              <circle className="car-reveal__satellite car-reveal__satellite--4" r={82} fill="black" />
            </g>
          </g>
        </mask>
      </defs>

      <image href={carPhoto} x={PHOTO_X} y={PHOTO_Y} width={PHOTO_W} height={PHOTO_H} preserveAspectRatio="xMidYMid meet" />
      <image href={carBlueprint} x={0} y={0} width={VIEW_W} height={VIEW_H} mask="url(#carHoleMask)" />
    </svg>
  );
}
