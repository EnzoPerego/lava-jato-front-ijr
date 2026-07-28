import { useEffect, useRef, useState } from "react";
import carBlueprint from "../../assets/defarc.png";
import carPhoto from "../../assets/def2026.png";
import "./CarRevealHero.css";
import { useVelocityTrail } from "./useVelocityTrail";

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
const TRAIL_RADIUS = 150;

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

  const { pointer, intensity, trail, handleMove, handleLeave } = useVelocityTrail({
    speedMin: 0.1,
    speedMax: 1.6,
    idleDelay: 130,
    speedSmoothing: 0.3,
    trailMinSpacing: 16,
    trailMaxPoints: 40,
    trailFadeMs: 5400,
    getLocalPoint: (clientX, clientY) => {
      const svg = svgRef.current;
      if (!svg) return null;
      const point = svg.createSVGPoint();
      point.x = clientX;
      point.y = clientY;
      const ctm = svg.getScreenCTM();
      if (!ctm) return null;
      const local = point.matrixTransform(ctm.inverse());
      return { x: local.x, y: local.y };
    },
  });

  return (
    <svg
      ref={svgRef}
      className="car-reveal"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      onMouseMove={(event) => handleMove(event.clientX, event.clientY)}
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
