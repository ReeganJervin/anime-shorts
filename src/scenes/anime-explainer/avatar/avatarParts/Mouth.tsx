import React from 'react';
import type { AvatarExpression } from './Face';

export type MouthShape = 'closed' | 'half' | 'open' | 'o';

export type MouthProps = {
  shape?: MouthShape;
  expression?: AvatarExpression;
};

const INK = '#181523';

export const Mouth: React.FC<MouthProps> = ({
  shape = 'closed',
  expression = 'normal',
}) => {
  // Surprised idle defaults to an 'o' mouth shape
  const resolved: MouthShape =
    expression === 'surprised' && shape === 'closed' ? 'o' : shape;

  if (resolved === 'closed') {
    // Excited has a slightly wider cheerful smile
    const d =
      expression === 'excited'
        ? 'M -16 -2 Q 0 11 16 -2'
        : 'M -13 0 Q 0 8 13 0';
    return (
      <g transform="translate(200 242)">
        <path
          d={d}
          fill="none"
          stroke={INK}
          strokeWidth={3.6}
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (resolved === 'half') {
    return (
      <g transform="translate(200 241)">
        <path
          d="M -14 -2 Q 0 -4 14 -2 C 11 9 -11 9 -14 -2 Z"
          fill="#5c1f2b"
          stroke={INK}
          strokeWidth={3.2}
          strokeLinejoin="round"
        />
        <path d="M -8 4 Q 0 1 8 4 C 5 7 -5 7 -8 4 Z" fill="#e67980" />
      </g>
    );
  }

  if (resolved === 'o') {
    return (
      <g transform="translate(200 243)">
        <ellipse
          cx={0}
          cy={1}
          rx={9.5}
          ry={11}
          fill="#5c1f2b"
          stroke={INK}
          strokeWidth={3.2}
        />
        <ellipse cx={0} cy={6} rx={5.5} ry={3.2} fill="#e67980" />
      </g>
    );
  }

  // 'open' — lively anime talking mouth with teeth highlight
  return (
    <g transform="translate(200 240)">
      <path
        d="M -17 -3 Q 0 -5 17 -3 C 14 15 -14 15 -17 -3 Z"
        fill="#5c1f2b"
        stroke={INK}
        strokeWidth={3.4}
        strokeLinejoin="round"
      />
      <path d="M -13 -3 L 13 -3 L 11 2 L -11 2 Z" fill="#ffffff" />
      <path d="M -10 7 Q 0 3 10 7 C 7 12 -7 12 -10 7 Z" fill="#e67980" />
    </g>
  );
};
