import React from 'react';

export type AvatarExpression = 'normal' | 'excited' | 'surprised';

export type FaceProps = {
  expression?: AvatarExpression;
  children?: React.ReactNode;
};

const INK = '#181523';
const SKIN = '#f8d5bd';
const SKIN_SHADE = '#e4ad92';

export const Face: React.FC<FaceProps> = ({ expression = 'normal', children }) => {
  const blushOpacity = expression === 'excited' ? 0.42 : 0.24;

  return (
    <g>
      {/* Left & right ears */}
      <g>
        <ellipse cx={110} cy={204} rx={15} ry={22} fill={SKIN} stroke={INK} strokeWidth={4.2} />
        <path d="M 107 195 C 112 200 112 210 107 215" fill="none" stroke={SKIN_SHADE} strokeWidth={2.8} strokeLinecap="round" />

        <ellipse cx={290} cy={204} rx={15} ry={22} fill={SKIN} stroke={INK} strokeWidth={4.2} />
        <path d="M 293 195 C 288 200 288 210 293 215" fill="none" stroke={SKIN_SHADE} strokeWidth={2.8} strokeLinecap="round" />
      </g>

      {/* Round anime head shape */}
      <path
        d="M 114 176 C 114 114 148 92 200 92 C 252 92 286 114 286 176 C 286 228 258 272 200 280 C 142 272 114 228 114 176 Z"
        fill={SKIN}
        stroke={INK}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />

      {/* Soft anime chin/cheek shadow */}
      <path
        d="M 122 212 C 134 252 164 274 200 278 C 236 274 266 252 278 212 C 262 246 234 264 200 266 C 166 264 138 246 122 212 Z"
        fill={SKIN_SHADE}
        opacity={0.55}
      />

      {/* Soft anime cheek blush */}
      <ellipse cx={148} cy={222} rx={16} ry={8} fill="#f28c82" opacity={blushOpacity} />
      <ellipse cx={252} cy={222} rx={16} ry={8} fill="#f28c82" opacity={blushOpacity} />

      {/* Simple anime nose */}
      <path
        d="M 202 208 C 205 213 205 217 200 219"
        fill="none"
        stroke="#c98d74"
        strokeWidth={2.8}
        strokeLinecap="round"
      />

      {/* Eyes & Mouth inside face */}
      {children}
    </g>
  );
};
