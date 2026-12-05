import React from 'react';

const INK = '#181523';
const HAIR = '#222638';
const HAIR_DARK = '#141724';
const HAIR_MID = '#303650';
const HAIR_HI = '#55608a';

export const HairBack: React.FC = () => (
  <g>
    {/* Simple dark rounded hair silhouette behind head/ears */}
    <path
      d="M 95 196 C 91 108 134 60 200 60 C 266 60 309 108 305 196 C 305 224 294 246 282 258 L 270 218 L 130 218 L 118 258 C 106 246 95 224 95 196 Z"
      fill={HAIR_DARK}
      stroke={INK}
      strokeWidth={4.2}
      strokeLinejoin="round"
    />
  </g>
);

export const HairFront: React.FC = () => (
  <g>
    {/* Clean dark anime bangs + top tuft + tapered side locks */}
    <path
      d="M 106 188 C 102 106 144 66 200 64 C 212 48 225 44 236 47 C 229 58 227 64 229 68 C 267 77 298 115 294 188 C 287 204 282 214 276 222 C 276 184 270 152 262 132 C 262 149 256 164 247 174 C 241 148 231 129 216 117 C 214 142 204 162 190 174 C 190 148 184 129 172 117 C 162 142 148 161 132 172 C 134 149 132 134 126 124 C 119 152 118 186 122 222 C 115 212 110 200 106 188 Z"
      fill={HAIR}
      stroke={INK}
      strokeWidth={4.2}
      strokeLinejoin="round"
    />

    {/* Subtle cel-shaded hair depth & curved anime highlight */}
    <path
      d="M 134 122 C 174 108 226 108 266 122 C 232 118 168 118 134 122 Z"
      fill={HAIR_MID}
      opacity={0.7}
    />
    <path
      d="M 140 101 C 174 84 226 84 260 101 C 226 95 174 95 140 101 Z"
      fill={HAIR_HI}
      opacity={0.82}
    />
  </g>
);
