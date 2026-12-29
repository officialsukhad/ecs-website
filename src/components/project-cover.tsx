import type { ReactNode } from 'react';
import type { Project } from '@/content/projects';
import { cn } from '@/lib/cn';

/** Deterministic pseudo-random value, so server and client draw the same picture. */
function noise(seed: number): number {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
}

function HexMap() {
  const cells: ReactNode[] = [];
  const zones: Record<string, string> = {
    '4-2': '#e4694f',
    '4-3': '#f0a030',
    '5-2': '#f0a030',
    '5-3': '#f3c66f',
    '3-2': '#f3c66f',
    '9-1': '#f0a030',
    '9-2': '#f3c66f',
    '10-1': '#f3c66f',
  };
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 13; col++) {
      const cx = col * 27 + (row % 2) * 13.5;
      const cy = row * 30 + 2;
      const fill = zones[`${col}-${row}`] ?? (noise(row * 13 + col) > 0.72 ? '#2f7f95' : '#236c82');
      cells.push(
        <path
          key={`${col}-${row}`}
          d={`M${cx} ${cy - 16.5}l12.5 7.5v18l-12.5 7.5-12.5-7.5v-18Z`}
          fill={fill}
        />,
      );
    }
  }
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill="#17546a" />
      {cells}
      <path d="M121.5 28c-11 0-19 8-19 18 0 13 19 31 19 31s19-18 19-31c0-10-8-18-19-18Z" fill="#fff8ec" />
      <circle cx="121.5" cy="46" r="7" fill="#c4442f" />
    </svg>
  );
}

function Cipher() {
  const rows = ['hello, server', 'revres ,olleh', 'wj{wjx%1tqqjm', 'hello, server'];
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill="#23202f" />
      {rows.map((row, y) =>
        [...row].map((character, x) => (
          <g key={`${x}-${y}`}>
            <rect
              x={18 + x * 22}
              y={16 + y * 38}
              width="19"
              height="32"
              rx="4"
              fill={y === 2 ? '#f0a030' : y === 1 ? '#4b4563' : '#37324a'}
            />
            <text
              x={27.5 + x * 22}
              y={38 + y * 38}
              textAnchor="middle"
              fontSize="16"
              fontWeight="600"
              fontFamily="var(--font-jetbrains), monospace"
              fill={y === 2 ? '#2c1a02' : '#e9e4f7'}
            >
              {character}
            </text>
          </g>
        )),
      )}
    </svg>
  );
}

function Cube({
  x,
  y,
  s,
  top,
  left,
  right,
}: {
  x: number;
  y: number;
  s: number;
  top: string;
  left: string;
  right: string;
}) {
  const h = s / 2;
  return (
    <>
      <path d={`M${x} ${y}l${s} ${h}-${s} ${h}-${s}-${h}Z`} fill={top} />
      <path d={`M${x - s} ${y + h}l${s} ${h}v${s}l-${s}-${h}Z`} fill={left} />
      <path d={`M${x + s} ${y + h}l-${s} ${h}v${s}l${s}-${h}Z`} fill={right} />
    </>
  );
}

function Blocks() {
  const heights = [
    [2, 1, 0, 0],
    [3, 2, 1, 0],
    [2, 2, 1, 1],
    [0, 1, 1, 0],
  ];
  const cubes: ReactNode[] = [];
  heights.forEach((row, j) =>
    row.forEach((height, i) => {
      for (let k = 0; k <= height; k++) {
        const grass = k === height;
        const lit = i === 3 && j === 2 && grass;
        cubes.push(
          <Cube
            key={`${i}-${j}-${k}`}
            x={160 + (i - j) * 22}
            y={62 + (i + j) * 11 - k * 22}
            s={22}
            top={lit ? '#ffd27d' : grass ? '#8fbf5f' : '#a9794c'}
            left={lit ? '#f0a030' : '#8a5c36'}
            right={lit ? '#d3821a' : '#6e4727'}
          />,
        );
      }
    }),
  );
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill="#a8d3e2" />
      <path d="M0 132h320v48H0Z" fill="#4f9ab3" />
      {cubes}
    </svg>
  );
}

function Rack() {
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill="#1d3a34" />
      <path d="M0 150h320v30H0Z" fill="#15302a" />
      {[0, 1, 2, 3].map((row) => (
        <g key={row} transform={`translate(44 ${26 + row * 32})`}>
          <rect width="124" height="26" rx="4" fill="#d9e6dd" />
          <rect x="7" y="7" width="58" height="12" rx="2" fill="#8fb0a0" />
          <circle cx="98" cy="13" r="3.5" fill={row === 2 ? '#f0a030' : '#4c7a3a'} />
          <circle cx="111" cy="13" r="3.5" fill="#4c7a3a" />
        </g>
      ))}
      <path
        d="M168 103h34c14 0 14-44 28-44h10"
        fill="none"
        stroke="#f0a030"
        strokeWidth="4"
        strokeDasharray="1 8"
        strokeLinecap="round"
      />
      <path
        d="M168 103h72M168 103h34c14 0 14 40 28 40h10"
        fill="none"
        stroke="#f0a030"
        strokeWidth="4"
        strokeDasharray="1 8"
        strokeLinecap="round"
      />
      {[59, 103, 143].map((y) => (
        <rect key={y} x="244" y={y - 13} width="38" height="26" rx="5" fill="#f3f0e2" />
      ))}
    </svg>
  );
}

function Sprite() {
  const pipe = (x: number, gapTop: number) => (
    <g key={x} fill="#5f9c43">
      <rect x={x} width="36" height={gapTop} />
      <rect x={x - 5} y={gapTop - 16} width="46" height="16" fill="#79b859" />
      <rect x={x} y={gapTop + 74} width="36" height="120" />
      <rect x={x - 5} y={gapTop + 74} width="46" height="16" fill="#79b859" />
    </g>
  );
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges">
      <rect width="320" height="180" fill="#8fd0dc" />
      <path d="M0 128h30v-12h40v12h50v-20h36v20h64v-14h44v14h56v52H0Z" fill="#c3e6d8" />
      {pipe(64, 48)}
      {pipe(196, 66)}
      <path d="M0 160h320v20H0Z" fill="#dccb8c" />
      <g transform="translate(130 74)">
        <path d="M8 0h24v4h6v6h4v14h-4v6h-6v4H8v-4H2v-6H0V10h2V4h6Z" fill="#d8452f" />
        <path d="M24 4h10v12H24Z" fill="#fff" />
        <path d="M30 8h4v6h-4Z" fill="#222" />
        <path d="M32 18h14v8H32Z" fill="#f0a030" />
        <path d="M4 14h14v10H4Z" fill="#f7dfc3" />
      </g>
    </svg>
  );
}

function Media() {
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill="#7e2f2a" />
      {Array.from({ length: 34 }, (_, i) => {
        const height = Math.round(14 + 96 * noise(i + 3) * Math.sin(((i + 1) / 35) * Math.PI));
        return (
          <rect
            key={i}
            x={24 + i * 8}
            y={90 - height / 2}
            width="4.5"
            height={height}
            rx="2.2"
            fill={i < 15 ? '#ffd9a0' : '#b4635a'}
          />
        );
      })}
      <circle cx="146" cy="90" r="25" fill="#fff6ec" />
      <path d="M138.5 77.5v25l20-12.5Z" fill="#7e2f2a" />
    </svg>
  );
}

function Notes() {
  const note = (x: number, y: number, rotate: number, fill: string) => (
    <g key={x} transform={`rotate(${rotate} ${x + 40} ${y + 45})`}>
      <rect x={x} y={y} width="80" height="92" rx="5" fill={fill} />
      <path
        d={`M${x + 12} ${y + 22}h42M${x + 12} ${y + 38}h56M${x + 12} ${y + 54}h50M${x + 12} ${y + 70}h30`}
        stroke="#23403a"
        strokeOpacity=".5"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </g>
  );
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill="#3d6d5c" />
      {note(42, 46, -7, '#f3c66f')}
      {note(120, 40, 2, '#fff6e2')}
      {note(200, 48, 8, '#a8d3e2')}
    </svg>
  );
}

function Code() {
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill="#253a6b" />
      {Array.from({ length: 14 }, (_, i) => {
        const height = i < 8 ? 22 + i * 13 : 26 + Math.round(noise(i * 3) * 108);
        return (
          <rect
            key={i}
            x={22 + i * 20}
            y={158 - height}
            width="15"
            height={height}
            rx="3"
            fill={i < 8 ? '#a9c3f0' : i === 8 ? '#f0a030' : '#5470a8'}
          />
        );
      })}
    </svg>
  );
}

function DesktopCover() {
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="180" fill="#87b4c4" />
      <path d="M0 84h320v96H0Z" fill="#557f91" />
      <path d="M190 90l34-40 14 12 18-24 30 20 34-8v64Z" fill="#a87b4e" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M0 ${92 + i * 18}h${84 + i * 26}l14 9v90H0Z`}
          fill={i % 2 ? '#6f9a4a' : '#86ad57'}
        />
      ))}
      <rect x="86" y="30" width="148" height="96" rx="8" fill="#fbfcfc" />
      <path d="M94 30h132a8 8 0 0 1 8 8v8H86v-8a8 8 0 0 1 8-8Z" fill="#dfe7e6" />
      <circle cx="95" cy="38" r="2.8" fill="#e4694f" />
      <circle cx="103" cy="38" r="2.8" fill="#f0a030" />
      <circle cx="111" cy="38" r="2.8" fill="#6f9a4a" />
      <rect x="96" y="56" width="34" height="34" rx="6" fill="#17627a" />
      <path
        d="M140 62h76M140 74h60M96 102h118M96 113h84"
        stroke="#b9c8c6"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <rect x="92" y="146" width="136" height="24" rx="8" fill="#eef4f4" opacity=".85" />
      {['#4e8446', '#17627a', '#dba45a', '#143039', '#1c2431', '#bf4a39'].map((fill, i) => (
        <rect key={fill} x={99 + i * 21} y="150" width="16" height="16" rx="4" fill={fill} />
      ))}
    </svg>
  );
}

const covers: Record<Project['cover'], () => ReactNode> = {
  hexmap: HexMap,
  cipher: Cipher,
  blocks: Blocks,
  rack: Rack,
  sprite: Sprite,
  media: Media,
  notes: Notes,
  code: Code,
  desktop: DesktopCover,
};

/** Illustration for a project, drawn from what the project does. Decorative. */
export function ProjectCover({ cover, className }: { cover: Project['cover']; className?: string }) {
  const Cover = covers[cover];
  return (
    <div className={cn('overflow-hidden [&>svg]:block [&>svg]:size-full', className)} aria-hidden="true">
      <Cover />
    </div>
  );
}
