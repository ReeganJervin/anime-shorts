import React from 'react';
import type { AvatarExpression } from './Face';

export type EyesProps = {
  /** 0 = open, 1 = closed */
  blink?: number;
  expression?: AvatarExpression;
  /** subtle eye glance -1..1 */
  lookX?: number;
};

const INK = '#181523';

export const Eyes: React.FC<EyesProps> = ({
  blink = 0,
  expression = 'normal',
  lookX = 0,
}) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const irisId = `iris_${uid}`;
  const isClosed = blink > 0.65;
  const openScaleY = Math.max(0.08, 1 - blink) * (expression === 'surprised' ? 1.14 : 1);
  const browLift = expression === 'surprised' ? -10 : expression === 'excited' ? -4.5 : 0;
  const pupilScale = expression === 'surprised' ? 0.68 : expression === 'excited' ? 1.06 : 1;
  const gx = lookX * 3.5;

  const eyes = [
    { cx: 162, cy: 192, brow: `M 138 ${156 + browLift} Q 162 ${146 + browLift} 183 ${155 + browLift}` },
    { cx: 238, cy: 192, brow: `M 217 ${155 + browLift} Q 238 ${146 + browLift} 262 ${156 + browLift}` },
  ];

  return (
    <g>
      <defs>
        <linearGradient id={irisId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#163c73" />
          <stop offset="48%" stopColor="#2f84e8" />
          <stop offset="100%" stopColor="#7ae0ff" />
        </linearGradient>
      </defs>

      {eyes.map((eye, i) => (
        <g key={i}>
          {/* Expressive anime eyebrow */}
          <path
            d={eye.brow}
            fill="none"
            stroke={INK}
            strokeWidth={3.8}
            strokeLinecap="round"
          />

          <g transform={`translate(${eye.cx} ${eye.cy})`}>
            {isClosed ? (
              /* Friendly curved blink arc */
              <path
                d="M -21 2 Q 0 12 21 2"
                fill="none"
                stroke={INK}
                strokeWidth={4.6}
                strokeLinecap="round"
              />
            ) : (
              <g transform={`scale(1 ${openScaleY})`}>
                {/* Crisp sclera */}
                <ellipse cx={0} cy={1} rx={21} ry={22.5} fill="#ffffff" />

                {/* Soft upper lid shadow */}
                <path
                  d="M -20 -6 C -10 -18 10 -18 20 -6 L 20 -14 C 10 -23 -10 -23 -20 -14 Z"
                  fill="#cfdbe8"
                />

                {/* Large expressive iris & pupil */}
                <g transform={`translate(${gx} 1)`}>
                  <ellipse
                    cx={0}
                    cy={1}
                    rx={13.8}
                    ry={16.8}
                    fill={`url(#${irisId})`}
                    stroke={INK}
                    strokeWidth={2.2}
                  />
                  {/* Subtle iris glow crescent */}
                  <path
                    d="M -9 8 C -4 14 4 14 9 8"
                    fill="none"
                    stroke="#b5f2ff"
                    strokeWidth={2.4}
                    strokeLinecap="round"
                    opacity={0.75}
                  />
                  <ellipse
                    cx={0}
                    cy={1}
                    rx={6.4 * pupilScale}
                    ry={7.8 * pupilScale}
                    fill="#0f1526"
                  />
                  {/* Dual anime eye sparkles */}
                  <circle cx={-5.5} cy={-6} r={4.8} fill="#ffffff" />
                  <circle cx={5.4} cy={6.2} r={2.3} fill="#ffffff" opacity={0.92} />
                  {expression === 'excited' && (
                    <circle cx={6.2} cy={-5.8} r={2.2} fill="#ffffff" />
                  )}
                </g>

                {/* Thick top anime eyelash + subtle lower lash */}
                <path
                  d="M -23 -2 C -14 -24 14 -24 23 -2"
                  fill="none"
                  stroke={INK}
                  strokeWidth={5.4}
                  strokeLinecap="round"
                />
                <path
                  d="M -14 21 Q 0 24 14 21"
                  fill="none"
                  stroke={INK}
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  opacity={0.75}
                />
              </g>
            )}
          </g>
        </g>
      ))}
    </g>
  );
};
