'use client';

import { useId, type ReactNode } from 'react';
import { SITE_ENVIRONMENT_META, type SiteEnvironmentScene } from './site-environment-types';

const f = (value: number) => value.toFixed(3);

function polar(radius: number, angle: number): [number, number] {
  return [Number(f(Math.cos(angle) * radius)), Number(f(Math.sin(angle) * radius))];
}

function orbitEllipse(radiusX: number, radiusY: number, rotation: number, stroke: string, opacity: number, width = 1.2, dash?: string) {
  return (
    <ellipse
      rx={radiusX}
      ry={radiusY}
      transform={`rotate(${f(rotation)})`}
      fill="none"
      stroke={stroke}
      strokeOpacity={opacity}
      strokeWidth={width}
      strokeDasharray={dash}
    />
  );
}

function ticks(radius: number, count: number, length: number, stroke: string, opacity: number) {
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    const [x1, y1] = polar(radius, angle);
    const [x2, y2] = polar(radius + (index % 4 === 0 ? length * 1.7 : length), angle);
    return (
      <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeOpacity={opacity} strokeWidth={index % 4 === 0 ? 1 : 0.6} />
    );
  });
}

function figure(scene: SiteEnvironmentScene, ids: Record<string, string>, accent: string, accent2: string): ReactNode {
  const metal = `url(#${ids.metal})`;
  const glass = `url(#${ids.glass})`;
  const core = `url(#${ids.core})`;
  const blur = `url(#${ids.blur})`;
  const ink = '#e9efec';

  switch (scene) {
    case 'services': {
      const panels = [
        { x: -190, y: -168, w: 58, h: 300, c: accent2, o: 0.2 },
        { x: -112, y: -92, w: 66, h: 336, c: accent, o: 0.26 },
        { x: -26, y: -214, w: 72, h: 404, c: accent2, o: 0.16 },
        { x: 66, y: -128, w: 62, h: 352, c: accent, o: 0.24 },
        { x: 148, y: -54, w: 54, h: 300, c: accent2, o: 0.18 },
      ];
      return (
        <>
          <ellipse cy={40} rx={250} ry={230} fill={`url(#${ids.a})`} opacity={0.45} filter={blur} />
          {panels.map((panel, index) => (
            <g key={panel.x}>
              <rect x={panel.x} y={panel.y} width={panel.w} height={panel.h} fill={panel.c} fillOpacity={panel.o} stroke={panel.c} strokeOpacity={0.45} strokeWidth={1} />
              <rect x={panel.x + panel.w - 6} y={panel.y + 6} width={2} height={panel.h - 12} fill={panel.c} fillOpacity={0.65} />
              <rect x={panel.x + 10} y={panel.y + 28 + index * 4} width={panel.w - 26} height={1} fill={ink} fillOpacity={0.16} />
            </g>
          ))}
          <g stroke={metal} strokeWidth={2} opacity={0.5}>
            <line x1={-224} y1={-236} x2={-224} y2={182} />
            <line x1={-224} y1={-236} x2={224} y2={-236} />
            <line x1={224} y1={-236} x2={224} y2={182} />
          </g>
          <g transform="translate(0 18)">
            <ellipse rx={126} ry={72} fill="none" stroke={accent} strokeOpacity={0.42} strokeWidth={1.4} />
            <ellipse rx={92} ry={52} fill="none" stroke={accent2} strokeOpacity={0.36} strokeWidth={1} transform="rotate(-18)" />
            <ellipse rx={54} ry={30} fill="none" stroke={ink} strokeOpacity={0.4} strokeWidth={1.2} transform="rotate(24)" />
            <circle r={8} fill={core} />
            <circle r={22} fill={accent} fillOpacity={0.16} filter={blur} />
          </g>
          {[
            [-146, -210, 12],
            [38, -244, 9],
            [170, -192, 14],
            [-88, 196, 10],
            [118, 214, 8],
          ].map(([x, y, s]) => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(45)`}>
              <rect x={-s / 2} y={-s / 2} width={s} height={s} fill={metal} stroke={accent2} strokeOpacity={0.5} strokeWidth={0.8} />
            </g>
          ))}
          <path d="M -220 188 H 220" stroke={ink} strokeOpacity={0.16} />
          <circle cx={-146} cy={188} r={3.4} fill={accent} />
          <circle cx={-60} cy={188} r={2.4} fill={accent2} fillOpacity={0.7} />
        </>
      );
    }

    case 'projects': {
      const frames = [
        { x: -190, y: -150, w: 230, h: 286, r: -5, o: 0.3 },
        { x: -64, y: -204, w: 252, h: 312, r: 1, o: 0.42 },
        { x: 82, y: -120, w: 214, h: 272, r: 5, o: 0.26 },
      ];
      return (
        <>
          <ellipse cy={10} rx={272} ry={240} fill={`url(#${ids.b})`} opacity={0.5} filter={blur} />
          <line x1={-250} y1={-264} x2={252} y2={-264} stroke={metal} strokeWidth={3} />
          {frames.map((frame, index) => (
            <g key={frame.x} transform={`translate(${frame.x + frame.w / 2} ${frame.y + frame.h / 2}) rotate(${frame.r}) translate(${-frame.w / 2} ${-frame.h / 2})`}>
              <line x1={frame.w / 2} y1={-frame.y - frame.h / 2 - 264 + frame.h / 2} x2={frame.w / 2} y2={0} stroke={ink} strokeOpacity={0.22} strokeWidth={0.8} />
              <rect width={frame.w} height={frame.h} fill={glass} fillOpacity={frame.o} stroke={metal} strokeWidth={6} />
              <rect x={9} y={9} width={frame.w - 18} height={frame.h - 18} fill="none" stroke={accent2} strokeOpacity={0.4} strokeWidth={0.9} />
              <rect x={18} y={frame.h - 46} width={frame.w * 0.42} height={2} fill={ink} fillOpacity={0.4} />
              <rect x={18} y={frame.h - 36} width={frame.w * 0.28} height={2} fill={accent} fillOpacity={0.55} />
              <circle cx={frame.w / 2} cy={-34} r={16} fill={`url(#${ids.a})`} opacity={0.5} filter={blur} />
              <circle cx={frame.w / 2} cy={-28} r={3.4} fill={accent} />
              {index === 1 && <rect x={0} y={0} width={3} height={frame.h} fill={accent} fillOpacity={0.55} />}
            </g>
          ))}
          <ellipse cy={214} rx={244} ry={26} fill="none" stroke={accent2} strokeOpacity={0.28} />
        </>
      );
    }

    case 'team': {
      return (
        <>
          <ellipse rx={286} ry={250} fill={`url(#${ids.a})`} opacity={0.42} filter={blur} />
          {orbitEllipse(232, 92, -24, accent, 0.5, 1.4)}
          {orbitEllipse(206, 114, 38, accent2, 0.44, 1.2)}
          {orbitEllipse(178, 148, -62, ink, 0.24, 0.9)}
          {orbitEllipse(132, 132, 0, accent, 0.32, 1)}
          <path d="M 0 -126 L 62 -38 L 30 92 L -30 92 L -62 -38 Z" fill={core} fillOpacity={0.55} stroke={accent} strokeOpacity={0.65} strokeWidth={1.2} />
          <path d="M 0 -126 L 30 92 M 62 -38 L -30 92 M -62 -38 L 30 92" stroke={ink} strokeOpacity={0.2} strokeWidth={0.8} />
          <circle cx={-186} cy={-102} r={5} fill={accent} />
          <circle cx={176} cy={54} r={4} fill={accent2} />
          <circle cx={-64} cy={150} r={3.4} fill={accent2} fillOpacity={0.8} />
          <circle cx={112} cy={-154} r={3} fill={ink} fillOpacity={0.7} />
          <circle r={11} fill={accent} fillOpacity={0.2} filter={blur} />
        </>
      );
    }

    case 'process': {
      const modules = Array.from({ length: 7 }, (_, index) => {
        const x = -214 + index * 72;
        const y = -156 + index * 52;
        return { x, y, active: index === 3 };
      });
      return (
        <>
          <ellipse cx={12} cy={24} rx={264} ry={214} fill={`url(#${ids.a})`} opacity={0.38} filter={blur} />
          <path d={modules.map((m, index) => `${index === 0 ? 'M' : 'L'} ${m.x} ${m.y}`).join(' ')} fill="none" stroke={ink} strokeOpacity={0.2} strokeWidth={1} strokeDasharray="3 6" />
          {modules.map((m, index) => (
            <g key={m.x} transform={`translate(${m.x} ${m.y})`}>
              <rect x={-28} y={-24} width={56} height={48} rx={4} fill={metal} stroke={m.active ? accent : ink} strokeOpacity={m.active ? 0.8 : 0.22} strokeWidth={m.active ? 1.6 : 0.9} />
              <rect x={-28} y={-24} width={56} height={10} rx={4} fill={accent2} fillOpacity={0.18} />
              <circle r={m.active ? 7 : 4} fill={m.active ? core : accent} fillOpacity={m.active ? 1 : 0.6} />
              {m.active && <circle r={30} fill={accent} fillOpacity={0.18} filter={blur} />}
              <text x={-24} y={38} fill={ink} fillOpacity={0.34} fontSize={9} fontFamily="monospace" letterSpacing="1.2">
                {String(index + 1).padStart(2, '0')}
              </text>
            </g>
          ))}
          <circle cx={modules[3].x} cy={modules[3].y - 26} r={3} fill={accent2} />
        </>
      );
    }

    case 'about': {
      return (
        <>
          <ellipse cy={10} rx={278} ry={244} fill={`url(#${ids.b})`} opacity={0.42} filter={blur} />
          <g transform="translate(-18 -8) rotate(-7)">
            <rect x={-120} y={-218} width={240} height={344} fill={glass} fillOpacity={0.28} stroke={metal} strokeWidth={2} />
            <rect x={-108} y={-204} width={216} height={316} fill="none" stroke={accent2} strokeOpacity={0.22} />
          </g>
          <g transform="translate(22 10) rotate(5)">
            <rect x={-112} y={-206} width={224} height={336} fill="none" stroke={accent} strokeOpacity={0.35} strokeWidth={1.2} />
          </g>
          {orbitEllipse(212, 122, -34, accent, 0.38, 1.3)}
          {orbitEllipse(228, 132, 52, accent2, 0.3, 1)}
          <path d="M 0 -172 L 54 -54 L 32 116 L 0 158 L -32 116 L -54 -54 Z" fill={core} fillOpacity={0.56} stroke="#f0e6d0" strokeOpacity={0.6} strokeWidth={1.2} />
          <path d="M 0 -172 V 158 M -54 -54 H 54 M -32 116 H 32" stroke={ink} strokeOpacity={0.22} strokeWidth={0.7} />
          <rect x={-188} y={-16} width={376} height={1.5} fill={accent} fillOpacity={0.45} />
          <circle cx={-170} cy={-12} r={3} fill={accent} />
          <circle cx={172} cy={-12} r={2.4} fill={ink} fillOpacity={0.6} />
          {ticks(196, 48, 6, ink, 0.22)}
        </>
      );
    }

    case 'insights': {
      return (
        <>
          <ellipse cy={6} rx={276} ry={244} fill={`url(#${ids.a})`} opacity={0.42} filter={blur} />
          <g transform="translate(122 118)">
            <polygon points="-210,-128 150,-150 196,-104 -166,-84" fill={glass} fillOpacity={0.3} stroke={accent2} strokeOpacity={0.4} />
            <g stroke={ink} strokeOpacity={0.28} strokeWidth={1}>
              <line x1={-140} y1={-114} x2={145} y2={-132} />
              <line x1={-104} y1={-102} x2={96} y2={-114} />
            </g>
          </g>
          <g transform="translate(52 66) rotate(4)">
            <rect x={-152} y={-196} width={224} height={286} fill={glass} fillOpacity={0.34} stroke={accent} strokeOpacity={0.45} strokeWidth={1} />
            <g fill={ink} fillOpacity={0.28}>
              <rect x={-126} y={-158} width={118} height={2} />
              <rect x={-126} y={-142} width={160} height={1.4} />
              <rect x={-126} y={-128} width={142} height={1.4} />
              <rect x={-126} y={-114} width={166} height={1.4} />
              <rect x={-126} y={-84} width={112} height={2} />
              <rect x={-126} y={-68} width={150} height={1.4} />
            </g>
            <circle cx={76} cy={-150} r={4.2} fill={accent} />
          </g>
          <g transform="translate(-98 -26)">
            <polygon points="-46,-156 68,-192 140,88 22,154" fill={glass} fillOpacity={0.18} stroke={accent2} strokeOpacity={0.36} />
            {[-150, -110, -70, -30, 10].map((y) => (
              <line key={y} x1={-18} y1={y - 20} x2={102} y2={y - 44} stroke={ink} strokeOpacity={0.16} strokeWidth={1} />
            ))}
          </g>
          <g stroke={accent} strokeOpacity={0.42} strokeWidth={0.9}>
            <line x1={-188} y1={-66} x2={-74} y2={-128} />
            <line x1={-74} y1={-128} x2={78} y2={-70} />
            <line x1={-188} y1={-66} x2={-122} y2={106} />
            <line x1={-122} y1={106} x2={78} y2={-70} />
            <line x1={78} y1={-70} x2={128} y2={126} />
            <line x1={-122} y1={106} x2={128} y2={126} />
          </g>
          {[
            [-188, -66, 4.2, accent],
            [-74, -128, 3.4, ink],
            [78, -70, 5, accent],
            [-122, 106, 3.6, accent2],
            [128, 126, 4.4, accent2],
          ].map(([x, y, r, color]) => (
            <g key={`${x}-${y}`}>
              <circle cx={x as number} cy={y as number} r={(r as number) * 3} fill={color as string} fillOpacity={0.14} filter={blur} />
              <circle cx={x as number} cy={y as number} r={r as number} fill={color as string} />
            </g>
          ))}
        </>
      );
    }

    case 'contact': {
      return (
        <>
          <ellipse cy={14} rx={264} ry={236} fill={`url(#${ids.a})`} opacity={0.44} filter={blur} />
          <circle r={152} fill="none" stroke={accent2} strokeOpacity={0.3} strokeWidth={1} strokeDasharray="18 16" />
          <circle r={112} fill="none" stroke={accent} strokeOpacity={0.44} strokeWidth={1.5} />
          <circle r={74} fill="none" stroke={accent2} strokeOpacity={0.36} strokeWidth={1} />
          <circle r={42} fill={glass} fillOpacity={0.14} stroke={ink} strokeOpacity={0.28} />
          <circle r={15} fill={core} />
          <circle r={42} fill={accent} fillOpacity={0.18} filter={blur} />
          <g fill="none" strokeLinecap="round">
            <path d="M -248 -152 C -172 -162 -140 -72 -62 -38" stroke={accent} strokeOpacity={0.55} strokeWidth={1.6} strokeDasharray="6 7" />
            <path d="M -236 132 C -150 148 -126 42 -58 30" stroke={accent2} strokeOpacity={0.5} strokeWidth={1.4} strokeDasharray="4 8" />
            <path d="M 18 -238 C 56 -168 18 -108 22 -62" stroke={ink} strokeOpacity={0.35} strokeWidth={1.2} strokeDasharray="3 7" />
          </g>
          <circle cx={-124} cy={-100} r={4} fill={accent} />
          <circle cx={-142} cy={88} r={3.4} fill={accent2} />
          <circle cx={30} cy={-186} r={3} fill={ink} fillOpacity={0.8} />
          <rect x={-14} y={-198} width={28} height={28} fill={metal} fillOpacity={0.5} stroke={accent} strokeOpacity={0.4} transform="rotate(12 0 -184)" />
        </>
      );
    }

    case 'privacy': {
      const blades = Array.from({ length: 8 }, (_, index) => index);
      return (
        <>
          <ellipse r={238} fill={`url(#${ids.b})`} opacity={0.4} filter={blur} />
          <circle r={202} fill="none" stroke={metal} strokeWidth={3} opacity={0.6} />
          <circle r={176} fill="none" stroke={accent2} strokeOpacity={0.4} strokeWidth={1.2} strokeDasharray="30 12 8 12" />
          <g>
            {blades.map((index) => (
              <g key={index} transform={`rotate(${index * 45})`}>
                <path d="M 0 -158 C 44 -126 48 -70 18 -32 L -20 -36 C -42 -76 -24 -134 0 -158 Z" fill={glass} fillOpacity={0.3} stroke={index % 2 ? accent2 : ink} strokeOpacity={0.42} strokeWidth={0.9} />
              </g>
            ))}
          </g>
          <circle r={58} fill="none" stroke={accent} strokeOpacity={0.6} strokeWidth={1.6} />
          <circle r={34} fill={core} fillOpacity={0.75} />
          <circle r={54} fill={accent} fillOpacity={0.16} filter={blur} />
          <path d="M 0 -204 V -174 M 204 0 H 174 M 0 204 V 174 M -204 0 H -174" stroke={accent} strokeOpacity={0.55} strokeWidth={1.2} />
          {ticks(220, 36, 5, ink, 0.24)}
        </>
      );
    }

    case 'terms': {
      return (
        <>
          <ellipse cy={4} rx={270} ry={236} fill={`url(#${ids.a})`} opacity={0.38} filter={blur} />
          <g transform="translate(0 -52)">
            <rect x={-13} y={-166} width={26} height={330} fill={metal} stroke={ink} strokeOpacity={0.25} />
            <rect x={-13} y={-166} width={26} height={330} fill={`url(#${ids.glass})`} fillOpacity={0.18} />
            <rect x={-146} y={-34} width={292} height={9} rx={4} fill={metal} stroke={accent} strokeOpacity={0.4} />
            <line x1={-136} y1={-27} x2={-136} y2={48} stroke={ink} strokeOpacity={0.4} strokeWidth={0.9} />
            <line x1={136} y1={-27} x2={136} y2={28} stroke={ink} strokeOpacity={0.4} strokeWidth={0.9} />
            <rect x={-176} y={48} width={80} height={96} fill={glass} fillOpacity={0.34} stroke={accent2} strokeOpacity={0.48} />
            <rect x={96} y={28} width={80} height={116} fill={glass} fillOpacity={0.26} stroke={accent} strokeOpacity={0.48} />
            <circle cx={0} cy={-34} r={7} fill={core} />
            <circle cx={-136} cy={-34} r={4} fill={accent} />
            <circle cx={136} cy={-34} r={4} fill={accent2} />
          </g>
          {orbitEllipse(252, 132, -28, accent2, 0.28, 1)}
          {orbitEllipse(280, 102, 36, accent, 0.24, 0.9)}
          <path d="M -206 166 H 206" stroke={ink} strokeOpacity={0.2} />
          <circle cx={0} cy={166} r={3.4} fill={accent} />
        </>
      );
    }

    case 'cookies': {
      const tokens = [
        [150, 54, 8, accent],
        [-168, -42, 6, accent2],
        [72, 142, 7, '#d8c7a2'],
        [-58, -158, 5, accent],
        [196, -78, 6, accent2],
        [-124, 118, 5, '#d8c7a2'],
      ] as const;
      return (
        <>
          <ellipse r={244} fill={`url(#${ids.a})`} opacity={0.42} filter={blur} />
          {orbitEllipse(226, 80, -22, accent, 0.5, 1.4)}
          {orbitEllipse(198, 102, 36, accent2, 0.44, 1.2)}
          {orbitEllipse(164, 122, -58, '#d8c7a2', 0.36, 1)}
          <circle r={60} fill="none" stroke={ink} strokeOpacity={0.25} />
          <circle r={44} fill={glass} fillOpacity={0.2} stroke={accent} strokeOpacity={0.5} />
          <circle r={18} fill={core} />
          <circle r={50} fill={accent} fillOpacity={0.16} filter={blur} />
          {tokens.map(([x, y, r, color]) => (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r={r} fill={color} fillOpacity={0.72} stroke={ink} strokeOpacity={0.35} strokeWidth={0.7} />
              <circle cx={x - 2} cy={y - 2} r={r * 0.32} fill={ink} fillOpacity={0.4} />
            </g>
          ))}
          {[
            [-196, 88],
            [102, -136],
            [222, 76],
          ].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x - 7} y={y - 7} width={14} height={14} rx={2} fill="#d8c7a2" fillOpacity={0.65} transform={`rotate(18 ${x} ${y})`} />
          ))}
        </>
      );
    }

    case 'data-requests': {
      const rails = [
        { y: -104, d: 'M -244 -104 H -84 L -44 -64 H 156', color: accent },
        { y: -16, d: 'M -250 -16 H -76 L -36 24 H 176', color: accent2 },
        { y: 72, d: 'M -234 72 H -66 L -26 112 H 152', color: ink },
      ];
      return (
        <>
          <ellipse cx={14} cy={10} rx={270} ry={234} fill={`url(#${ids.a})`} opacity={0.4} filter={blur} />
          {rails.map((rail, index) => (
            <g key={rail.y}>
              <path d={rail.d} fill="none" stroke={rail.color} strokeOpacity={0.44} strokeWidth={1.1} strokeDasharray={index === 2 ? '4 6' : undefined} />
              <rect x={[-148, -96, 74][index]} y={rail.y - 26 - index * 4} width={22} height={22} fill={metal} stroke={rail.color} strokeOpacity={0.5} transform={`rotate(${index * 8 + 12} ${[-137, -85, 85][index]} ${rail.y - 15})`} />
            </g>
          ))}
          <g transform="translate(28 12) rotate(-8)">
            <ellipse rx={128} ry={172} fill="none" stroke={accent} strokeOpacity={0.42} strokeWidth={1.4} />
            <ellipse rx={104} ry={144} fill="none" stroke={accent2} strokeOpacity={0.36} strokeWidth={1} />
            <rect x={-74} y={-112} width={148} height={224} rx={10} fill={glass} fillOpacity={0.18} stroke={ink} strokeOpacity={0.28} />
            <line x1={-74} y1={-26} x2={74} y2={-26} stroke={accent} strokeOpacity={0.55} strokeWidth={1.4} />
            <circle cx={0} cy={8} r={10} fill={core} />
            <circle cx={0} cy={8} r={36} fill={accent} fillOpacity={0.15} filter={blur} />
          </g>
          {ticks(212, 40, 5, ink, 0.2)}
        </>
      );
    }

    case 'service-detail': {
      const layers = [-148, -74, 0, 74, 148];
      const hex = (y: number, scale: number) =>
        `0,${y - 22 * scale} ${64 * scale},${y - 11 * scale} ${64 * scale},${y + 11 * scale} 0,${y + 22 * scale} ${-64 * scale},${y + 11 * scale} ${-64 * scale},${y - 11 * scale}`;
      return (
        <>
          <ellipse rx={256} ry={234} fill={`url(#${ids.a})`} opacity={0.4} filter={blur} />
          <line x1={0} y1={-252} x2={0} y2={252} stroke={accent} strokeOpacity={0.38} strokeWidth={1} strokeDasharray="3 6" />
          {layers.map((y, index) => (
            <polygon key={y} points={hex(y, 1 - Math.abs(index - 2) * 0.08)} fill={index === 2 ? glass : metal} fillOpacity={index === 2 ? 0.36 : 0.5} stroke={index % 2 ? accent2 : accent} strokeOpacity={0.5} strokeWidth={1} />
          ))}
          {ticks(186, 48, 6, ink, 0.24)}
          <circle r={166} fill="none" stroke={accent2} strokeOpacity={0.3} strokeWidth={1.2} transform="rotate(-18)" />
          <circle r={132} fill="none" stroke={accent} strokeOpacity={0.4} strokeWidth={1.4} transform="rotate(22)" />
          {[
            [166, -110],
            [-174, 94],
            [72, 186],
            [-86, -188],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={7} fill={metal} stroke={accent} strokeOpacity={0.55} strokeWidth={0.8} />
          ))}
          <circle r={14} fill={core} />
        </>
      );
    }

    case 'project-detail': {
      const chapters = Array.from({ length: 6 }, (_, index) => index);
      return (
        <>
          <ellipse cy={12} rx={274} ry={242} fill={`url(#${ids.b})`} opacity={0.42} filter={blur} />
          <path d="M -186 226 V -118 C -186 -238 -88 -280 0 -280 C 88 -280 186 -238 186 -118 V 226" fill="none" stroke={metal} strokeWidth={3} opacity={0.65} />
          <path d="M -154 226 V -106 C -154 -202 -76 -242 0 -242 C 76 -242 154 -202 154 -106 V 226" fill="none" stroke={accent2} strokeOpacity={0.26} strokeWidth={1} />
          <g transform="translate(0 6)">
            <rect x={-84} y={-172} width={168} height={268} fill={glass} fillOpacity={0.26} stroke={metal} strokeWidth={6} />
            <rect x={-70} y={-158} width={140} height={240} fill="none" stroke={accent} strokeOpacity={0.35} />
            <rect x={-70} y={-30} width={140} height={2} fill={accent} fillOpacity={0.7} />
            <circle cx={0} cy={-152} r={10} fill={accent} fillOpacity={0.2} filter={blur} />
            <circle cx={0} cy={-16} r={4} fill={core} />
          </g>
          <line x1={0} y1={-280} x2={0} y2={-176} stroke={ink} strokeOpacity={0.3} />
          {chapters.map((index) => (
            <g key={index} transform={`translate(${-232 + index * 14} ${-176 + index * 56})`}>
              <rect width={5} height={38} fill={index === 2 ? accent : ink} fillOpacity={index === 2 ? 0.85 : 0.22} />
            </g>
          ))}
          <ellipse cy={238} rx={184} ry={24} fill="none" stroke={accent2} strokeOpacity={0.35} />
          <ellipse cy={238} rx={110} ry={12} fill={accent} fillOpacity={0.08} filter={blur} />
        </>
      );
    }

    case 'team-profile': {
      return (
        <>
          <ellipse rx={236} ry={262} fill={`url(#${ids.a})`} opacity={0.44} filter={blur} />
          {orbitEllipse(188, 246, 0, accent, 0.42, 1.4)}
          {orbitEllipse(146, 206, 0, accent2, 0.38, 1.1)}
          {orbitEllipse(216, 164, -22, accent, 0.3, 0.9)}
          <path d="M 0 -156 L 74 -44 L 42 122 L 0 176 L -42 122 L -74 -44 Z" fill={core} fillOpacity={0.52} stroke="#f0e6d0" strokeOpacity={0.55} />
          <path d="M 0 -156 V 176 M -74 -44 H 74 M -42 122 H 42" stroke={ink} strokeOpacity={0.22} strokeWidth={0.7} />
          <circle cx={-152} cy={-132} r={5} fill={accent} />
          <circle cx={156} cy={84} r={4} fill={accent2} />
          <circle cx={-78} cy={154} r={3.4} fill={accent2} />
          <circle cx={112} cy={-168} r={3} fill={ink} fillOpacity={0.7} />
          <circle r={14} fill={accent} fillOpacity={0.18} filter={blur} />
        </>
      );
    }

    case 'article': {
      return (
        <>
          <ellipse rx={268} ry={236} fill={`url(#${ids.a})`} opacity={0.42} filter={blur} />
          <g transform="translate(-6 -10)">
            <polygon points="0,-188 -108,138 108,138" fill={glass} fillOpacity={0.3} stroke={accent2} strokeOpacity={0.45} strokeWidth={1.2} />
            <polygon points="0,-188 -34,138 46,138" fill={accent} fillOpacity={0.16} stroke={accent} strokeOpacity={0.34} />
            <line x1={0} y1={-188} x2={0} y2={138} stroke={ink} strokeOpacity={0.32} />
          </g>
          <polygon points="-228,-84 -82,-138 -46,-102 -192,-48" fill={accent} fillOpacity={0.18} stroke={accent} strokeOpacity={0.45} />
          <polygon points="96,-156 226,-192 246,-152 116,-116" fill={glass} fillOpacity={0.28} stroke={ink} strokeOpacity={0.28} />
          <g transform="translate(128 130) rotate(-6)">
            <rect x={-108} y={-78} width={176} height={176} fill={glass} fillOpacity={0.24} stroke={accent2} strokeOpacity={0.36} />
            <g fill={ink} fillOpacity={0.25}>
              <rect x={-88} y={-50} width={96} height={2} />
              <rect x={-88} y={-34} width={124} height={1.4} />
              <rect x={-88} y={-20} width={108} height={1.4} />
              <rect x={-88} y={-6} width={132} height={1.4} />
              <rect x={-88} y={16} width={84} height={1.4} />
            </g>
          </g>
          <path d="M -240 92 C -150 60 -110 48 -44 22" fill="none" stroke={accent} strokeOpacity={0.55} strokeWidth={1.4} />
          <path d="M 44 -8 C 106 -42 156 -52 226 -92" fill="none" stroke={accent2} strokeOpacity={0.5} strokeWidth={1.2} />
          <circle cx={0} cy={52} r={5} fill={core} />
          <circle cx={0} cy={52} r={30} fill={accent} fillOpacity={0.16} filter={blur} />
        </>
      );
    }

    case 'profile': {
      return (
        <>
          <ellipse r={248} fill={`url(#${ids.b})`} opacity={0.4} filter={blur} />
          {[0, 1, 2, 3].map((index) => (
            <rect
              key={index}
              x={-210 + index * 36}
              y={-210 + index * 36}
              width={420 - index * 72}
              height={420 - index * 72}
              fill="none"
              stroke={index % 2 ? accent2 : accent}
              strokeOpacity={0.5 - index * 0.08}
              strokeWidth={index === 1 ? 2 : 1.2}
              transform={`rotate(${index * 12 + 8})`}
            />
          ))}
          <path d="M 0 -128 L 74 0 L 0 128 L -74 0 Z" fill={core} fillOpacity={0.56} stroke="#f0e6d0" strokeOpacity={0.55} />
          <path d="M 0 -128 V 128 M -74 0 H 74" stroke={ink} strokeOpacity={0.24} strokeWidth={0.8} />
          <circle cx={-164} cy={-108} r={5} fill={accent} />
          <circle cx={158} cy={-92} r={4} fill={accent2} />
          <circle cx={142} cy={142} r={5} fill={accent2} />
          <circle cx={-132} cy={148} r={3.4} fill={accent} />
          <circle r={16} fill={accent} fillOpacity={0.18} filter={blur} />
        </>
      );
    }

    case 'not-found':
    default: {
      return (
        <>
          <ellipse cx={16} cy={-10} rx={250} ry={236} fill={`url(#${ids.a})`} opacity={0.44} filter={blur} />
          <path d="M -206 -118 A 238 238 0 0 1 122 -208" fill="none" stroke={accent} strokeOpacity={0.44} strokeWidth={1.6} strokeDasharray="40 18 8 20" />
          <path d="M 214 46 A 238 238 0 0 1 34 234" fill="none" stroke={accent2} strokeOpacity={0.38} strokeWidth={1.2} strokeDasharray="26 20 6 16" />
          <path d="M -178 136 A 226 226 0 0 0 -38 230" fill="none" stroke={ink} strokeOpacity={0.25} strokeWidth={1} strokeDasharray="4 10" />
          <g transform="translate(14 6) rotate(24)">
            <polygon points="-10,-142 42,-16 22,142 -20,96 -48,-28" fill={glass} fillOpacity={0.34} stroke={accent2} strokeOpacity={0.55} strokeWidth={1.2} />
            <polygon points="-10,-142 0,0 -20,96 -48,-28" fill={accent} fillOpacity={0.16} />
          </g>
          <circle cx={18} cy={16} r={9} fill={core} />
          <circle cx={18} cy={16} r={46} fill={accent} fillOpacity={0.18} filter={blur} />
          {[
            [-136, -42, 14, 22],
            [176, 120, 12, -18],
            [-88, 186, 9, 8],
            [198, -142, 10, 36],
            [88, -206, 8, -24],
          ].map(([x, y, s, r]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={s} height={s} fill={metal} stroke={accent2} strokeOpacity={0.4} strokeWidth={0.8} transform={`rotate(${r} ${x + s / 2} ${y + s / 2})`} />
          ))}
          {ticks(190, 36, 5, ink, 0.18)}
        </>
      );
    }
  }
}

export function SiteEnvironmentPoster({ scene }: { scene: SiteEnvironmentScene }) {
  const prefix = `env-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const meta = SITE_ENVIRONMENT_META[scene];
  const ids = {
    a: `${prefix}-a`,
    b: `${prefix}-b`,
    glass: `${prefix}-glass`,
    metal: `${prefix}-metal`,
    core: `${prefix}-core`,
    blur: `${prefix}-blur`,
  };
  const cx = meta.anchor === 'left' ? 300 : 900;
  const cy = 430;
  const preserve = meta.anchor === 'left' ? 'xMinYMid slice' : 'xMaxYMid slice';

  return (
    <svg
      viewBox="0 0 1200 900"
      preserveAspectRatio={preserve}
      className="site-environment-svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={ids.a} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={meta.accent} stopOpacity="0.55" />
          <stop offset="0.48" stopColor={meta.accent} stopOpacity="0.16" />
          <stop offset="1" stopColor={meta.accent} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={ids.b} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={meta.accent2} stopOpacity="0.45" />
          <stop offset="0.55" stopColor={meta.accent2} stopOpacity="0.12" />
          <stop offset="1" stopColor={meta.accent2} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={ids.core} cx="38%" cy="34%" r="70%">
          <stop offset="0" stopColor="#f4fffb" />
          <stop offset="0.34" stopColor={meta.accent} />
          <stop offset="0.78" stopColor="#0c5a4d" />
          <stop offset="1" stopColor="#05201d" />
        </radialGradient>
        <linearGradient id={ids.glass} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={meta.accent2} stopOpacity="0.4" />
          <stop offset="0.55" stopColor="#0b1517" stopOpacity="0.62" />
          <stop offset="1" stopColor={meta.accent} stopOpacity="0.26" />
        </linearGradient>
        <linearGradient id={ids.metal} x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0" stopColor="#111819" />
          <stop offset="0.28" stopColor="#4d5a59" />
          <stop offset="0.52" stopColor="#b7c2be" />
          <stop offset="0.74" stopColor="#4a5756" />
          <stop offset="1" stopColor="#0b1112" />
        </linearGradient>
        <filter id={ids.blur} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="24" />
        </filter>
      </defs>

      <g opacity="0.6">
        {Array.from({ length: 7 }, (_, index) => {
          const x = cx - 270 + index * 90;
          return (
            <line
              key={x}
              x1={x}
              y1={cy - 310}
              x2={x}
              y2={cy + 310}
              stroke="#f1ece2"
              strokeOpacity={index % 3 === 0 ? 0.075 : 0.035}
              strokeWidth="1"
            />
          );
        })}
        <line x1={cx - 300} y1={cy + 286} x2={cx + 300} y2={cy + 286} stroke="#f1ece2" strokeOpacity="0.07" />
        <path d={`M ${cx - 300} ${cy - 286} V ${cy - 262} M ${cx - 300} ${cy - 286} H ${cx - 276}`} stroke={meta.accent} strokeOpacity="0.32" />
        <path d={`M ${cx + 300} ${cy + 286} V ${cy + 262} M ${cx + 300} ${cy + 286} H ${cx + 276}`} stroke={meta.accent2} strokeOpacity="0.28" />
      </g>

      <g transform={`translate(${cx} ${cy})`}>{figure(scene, ids, meta.accent, meta.accent2)}</g>

      <g transform={`translate(${cx} ${cy})`} opacity="0.5">
        <text x={meta.anchor === 'left' ? -250 : 250} y={282} textAnchor={meta.anchor === 'left' ? 'start' : 'end'} fill="#9ca8a5" fontSize="10" fontFamily="monospace" letterSpacing="2.4">
          {meta.label.toUpperCase()} / ARCHIVE FRAME
        </text>
      </g>
    </svg>
  );
}
