import { useEffect, useRef, useState, type MouseEvent, type TouchEvent } from "react";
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

// "passes" automáticos quando o mouse fica parado: cada onda sorteia entre 1
// e 3 passes simultâneos e independentes, cada um com seu próprio caminho
// curvo e seu próprio rastro — todos alimentam o mesmo pipeline de
// velocidade/rastro do mouse real. Passes curtos e rápidos, espaçados por uma
// pausa maior entre uma onda e outra. Qualquer movimento real do mouse
// cancela tudo na hora e assume o controle.
const AUTO_IDLE_DELAY = 2500;
const AUTO_MAX_CONCURRENT_SWEEPS = 3;
const AUTO_SWEEP_STAGGER_MS = 220;
const AUTO_SWEEP_PAUSE_RANGE: [number, number] = [200, 500];
const AUTO_SWEEP_DURATION_RANGE: [number, number] = [320, 450];
const AUTO_SWEEP_MARGIN_X = VIEW_W * 0.15;
const AUTO_SWEEP_MARGIN_Y = VIEW_H * 0.2;
// o quanto a curva pode "arquear" pro lado em relação à distância entre os
// pontos — é isso que tira o passe de ser sempre uma linha reta
const AUTO_SWEEP_BOW_RATIO_RANGE: [number, number] = [0.15, 0.5];

interface Point {
  x: number;
  y: number;
}

interface TrailPoint extends Point {
  id: number;
}

// rastreia velocidade/rastro de UM "cursor" (o mouse real ou um passe
// automático) de forma isolada, pra vários poderem se mover ao mesmo tempo
// sem interferir um no outro
interface CursorTracker {
  lastMove: { x: number; y: number; t: number } | null;
  lastTrailPoint: Point | null;
  smoothedSpeed: number;
  idleTimer: number | undefined;
}

function createTracker(): CursorTracker {
  return { lastMove: null, lastTrailPoint: null, smoothedSpeed: 0, idleTimer: undefined };
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function randomPointInView(): Point {
  return {
    x: randomBetween(AUTO_SWEEP_MARGIN_X, VIEW_W - AUTO_SWEEP_MARGIN_X),
    y: randomBetween(AUTO_SWEEP_MARGIN_Y, VIEW_H - AUTO_SWEEP_MARGIN_Y),
  };
}

// ponto de controle deslocado perpendicularmente à reta from→to, pra curva
// nunca ser reta — o lado e a intensidade do arco são sorteados a cada passe
function randomCurveControl(from: Point, to: Point): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  const perpX = -dy / dist;
  const perpY = dx / dist;
  const side = Math.random() < 0.5 ? -1 : 1;
  const bow = randomBetween(AUTO_SWEEP_BOW_RATIO_RANGE[0], AUTO_SWEEP_BOW_RATIO_RANGE[1]) * dist * side;

  return {
    x: clamp((from.x + to.x) / 2 + perpX * bow, 0, VIEW_W),
    y: clamp((from.y + to.y) / 2 + perpY * bow, 0, VIEW_H),
  };
}

function quadraticBezier(p0: Point, p1: Point, p2: Point, t: number): Point {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
  };
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function TrailBlob({ x, y }: Point) {
  const [shrunk, setShrunk] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShrunk(true), 16);
    return () => window.clearTimeout(timer);
  }, []);

  return <circle className="car-reveal__trail" cx={x} cy={y} r={shrunk ? 0 : TRAIL_RADIUS} fill="black" />;
}

function BlobGroup({ x, y, intensity }: { x: number; y: number; intensity: number }) {
  return (
    <g
      className="car-reveal__blob"
      style={{
        transform: `translate(${x}px, ${y}px) scale(${intensity})`,
        transitionDuration: intensity > 0 ? "420ms" : "5400ms",
      }}
    >
      <circle r={CORE_RADIUS} fill="black" />
      <circle className="car-reveal__satellite car-reveal__satellite--1" r={132} fill="black" />
      <circle className="car-reveal__satellite car-reveal__satellite--2" r={112} fill="black" />
      <circle className="car-reveal__satellite car-reveal__satellite--3" r={96} fill="black" />
      <circle className="car-reveal__satellite car-reveal__satellite--4" r={82} fill="black" />
    </g>
  );
}

export function CarRevealHero() {
  const svgRef = useRef<SVGSVGElement>(null);
  const nextTrailIdRef = useRef(0);

  const realTrackerRef = useRef<CursorTracker>(createTracker());
  // cada onda automática invalida a anterior incrementando essa geração —
  // qualquer passe "antigo" ainda em voo se auto-cancela ao checar o valor
  const generationRef = useRef(0);
  const autoWaveTimerRef = useRef<number | undefined>(undefined);
  const autoRunnerIdRef = useRef(0);

  const [pointer, setPointer] = useState({ x: VIEW_W / 2, y: VIEW_H / 2 });
  const [intensity, setIntensity] = useState(0);
  const [trail, setTrail] = useState<TrailPoint[]>([]);
  const [autoBlobs, setAutoBlobs] = useState<Record<number, { x: number; y: number; intensity: number }>>(
    {},
  );

  function addTrailPointFor(tracker: CursorTracker, x: number, y: number) {
    const last = tracker.lastTrailPoint;
    if (last && Math.hypot(x - last.x, y - last.y) < TRAIL_MIN_SPACING) return;
    tracker.lastTrailPoint = { x, y };

    const id = nextTrailIdRef.current++;
    setTrail((prev) => {
      const next = [...prev, { id, x, y }];
      return next.length > TRAIL_MAX_POINTS ? next.slice(next.length - TRAIL_MAX_POINTS) : next;
    });
    window.setTimeout(() => {
      setTrail((prev) => prev.filter((point) => point.id !== id));
    }, TRAIL_FADE_MS + 200);
  }

  // núcleo compartilhado: tanto o mouse real quanto cada passe automático de
  // idle alimentam o mesmo pipeline (velocidade → intensidade, rastro etc.),
  // cada um com seu próprio tracker isolado e seu próprio "onUpdate"
  function processPoint(
    tracker: CursorTracker,
    x: number,
    y: number,
    now: number,
    onUpdate: (x: number, y: number, intensity: number) => void,
  ) {
    const last = tracker.lastMove;
    let rawSpeed = 0;
    if (last) {
      const dt = Math.max(now - last.t, 1);
      const dist = Math.hypot(x - last.x, y - last.y);
      rawSpeed = dist / dt;
    }
    tracker.lastMove = { x, y, t: now };

    // média móvel em vez do valor bruto por evento — evita saltos entre
    // amostras ruidosas e deixa o crescimento/acompanhamento mais fluido
    tracker.smoothedSpeed += (rawSpeed - tracker.smoothedSpeed) * SPEED_SMOOTHING;
    const nextIntensity = Math.min(
      1,
      Math.max(0, (tracker.smoothedSpeed - SPEED_MIN) / (SPEED_MAX - SPEED_MIN)),
    );

    onUpdate(x, y, nextIntensity);
    addTrailPointFor(tracker, x, y);

    window.clearTimeout(tracker.idleTimer);
    tracker.idleTimer = window.setTimeout(() => onUpdate(x, y, 0), IDLE_DELAY);
  }

  function stopAutoSweep() {
    window.clearTimeout(autoWaveTimerRef.current);
    generationRef.current += 1;
    setAutoBlobs({});
  }

  function scheduleNextWave(delay: number) {
    window.clearTimeout(autoWaveTimerRef.current);
    autoWaveTimerRef.current = window.setTimeout(runAutoSweepWave, delay);
  }

  function spawnAutoRunner(slotId: number, generation: number) {
    const tracker = createTracker();
    const from = randomPointInView();
    const to = randomPointInView();
    const control = randomCurveControl(from, to);
    const duration = randomBetween(AUTO_SWEEP_DURATION_RANGE[0], AUTO_SWEEP_DURATION_RANGE[1]);
    const start = performance.now();

    function updateSlot(x: number, y: number, blobIntensity: number) {
      setAutoBlobs((prev) => {
        if (blobIntensity <= 0) {
          if (!(slotId in prev)) return prev;
          const next = { ...prev };
          delete next[slotId];
          return next;
        }
        return { ...prev, [slotId]: { x, y, intensity: blobIntensity } };
      });
    }

    function step(now: number) {
      // uma onda mais nova (ou uma interação real) já invalidou esse passe
      if (generationRef.current !== generation) return;

      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = easeInOutQuad(t);
      const point = quadraticBezier(from, control, to, eased);
      processPoint(tracker, point.x, point.y, now, updateSlot);

      if (t < 1) {
        window.requestAnimationFrame(step);
      }
    }

    window.requestAnimationFrame(step);
  }

  function runAutoSweepWave() {
    const generation = generationRef.current;
    const runnerCount = 1 + Math.floor(Math.random() * AUTO_MAX_CONCURRENT_SWEEPS);

    for (let i = 0; i < runnerCount; i++) {
      const slotId = autoRunnerIdRef.current++;
      const startDelay = Math.random() * AUTO_SWEEP_STAGGER_MS;
      window.setTimeout(() => {
        if (generationRef.current !== generation) return;
        spawnAutoRunner(slotId, generation);
      }, startDelay);
    }

    const wavePause = randomBetween(AUTO_SWEEP_PAUSE_RANGE[0], AUTO_SWEEP_PAUSE_RANGE[1]);
    scheduleNextWave(AUTO_SWEEP_STAGGER_MS + AUTO_SWEEP_DURATION_RANGE[1] + wavePause);
  }

  useEffect(() => {
    scheduleNextWave(AUTO_IDLE_DELAY);
    return () => {
      window.clearTimeout(realTrackerRef.current.idleTimer);
      window.clearTimeout(autoWaveTimerRef.current);
      generationRef.current += 1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleClientPoint(clientX: number, clientY: number) {
    const svg = svgRef.current;
    if (!svg) return;
    const point = svg.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const local = point.matrixTransform(ctm.inverse());

    // interação real sempre tem prioridade: cancela os passes automáticos em
    // andamento e só deixa eles voltarem depois de um novo período parado
    stopAutoSweep();
    scheduleNextWave(AUTO_IDLE_DELAY);

    processPoint(realTrackerRef.current, local.x, local.y, performance.now(), (x, y, i) => {
      setPointer({ x, y });
      setIntensity(i);
    });
  }

  function handleMove(event: MouseEvent<SVGSVGElement>) {
    handleClientPoint(event.clientX, event.clientY);
  }

  function handleLeave() {
    window.clearTimeout(realTrackerRef.current.idleTimer);
    realTrackerRef.current = createTracker();
    setIntensity(0);
    stopAutoSweep();
    scheduleNextWave(AUTO_IDLE_DELAY);
  }

  function handleTouchMove(event: TouchEvent<SVGSVGElement>) {
    const touch = event.touches[0];
    if (!touch) return;
    // evita rolar a página enquanto o dedo desliza sobre o carro
    event.preventDefault();
    handleClientPoint(touch.clientX, touch.clientY);
  }

  return (
    <svg
      ref={svgRef}
      className="car-reveal"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleLeave}
      role="img"
      aria-label="Ilustração de um veículo — mexa o mouse ou o dedo sobre ele para revelar detalhes"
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
            {Object.entries(autoBlobs).map(([slotId, blob]) => (
              <BlobGroup key={`auto-${slotId}`} x={blob.x} y={blob.y} intensity={blob.intensity} />
            ))}
            <BlobGroup x={pointer.x} y={pointer.y} intensity={intensity} />
          </g>
        </mask>
      </defs>

      <image href={carPhoto} x={PHOTO_X} y={PHOTO_Y} width={PHOTO_W} height={PHOTO_H} preserveAspectRatio="xMidYMid meet" />
      <image href={carBlueprint} x={0} y={0} width={VIEW_W} height={VIEW_H} mask="url(#carHoleMask)" />
    </svg>
  );
}
