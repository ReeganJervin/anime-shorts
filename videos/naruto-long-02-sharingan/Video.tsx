import React from 'react';
import { EndScreen, defineVideo, type Timing } from '../../src/kit';
import { withPresenterAvatar } from '../../src/scenes/anime-explainer/avatar/withPresenterAvatar';
import config from './config.json';
import timing from './timing.json';
import * as A from './scenes-a';
import * as B from './scenes-b';
import * as C from './scenes-c';

// Long video 2: Every Major Sharingan Power, Explained (wide 1920 x 1080, ~12 min, 11 chapters).
// The scenes live in scenes-a.tsx (intro, chapters 1-2), scenes-b.tsx (3-6) and scenes-c.tsx (7-11).
// One scene per script line (0-based); chapter title cards are added by the engine.

const Outro: React.FC = () => <EndScreen />;

const baseVideo = defineVideo({
  config: config as Parameters<typeof defineVideo>[0]['config'],
  timing: timing as Timing,
  scenes: [
    // intro
    { line: 0, component: A.I0 },
    { line: 1, component: A.I1 },
    { line: 2, component: A.I2, panel: false },
    { line: 3, component: A.I3 },
    { line: 4, component: A.I4 },
    { line: 5, component: A.I5 },
    { line: 6, component: A.I6 },
    // 1. the Sharingan
    { line: 7, component: A.C1a },
    { line: 8, component: A.C1b },
    { line: 9, component: A.C1c },
    { line: 10, component: A.C1d },
    { line: 11, component: A.C1e },
    { line: 12, component: A.C1f },
    { line: 13, component: A.C1g },
    { line: 14, component: A.C1h },
    { line: 15, component: A.C1i },
    { line: 16, component: A.C1j },
    { line: 17, component: A.C1k },
    { line: 18, component: A.C1l },
    { line: 19, component: A.C1m },
    { line: 20, component: A.C1n },
    { line: 21, component: A.C1o },
    { line: 22, component: A.C1p },
    { line: 23, component: A.C1q },
    // 2. the Mangekyō
    { line: 24, component: A.C2a },
    { line: 25, component: A.C2b },
    { line: 26, component: A.C2c },
    { line: 27, component: A.C2d },
    { line: 28, component: A.C2e },
    { line: 29, component: A.C2f },
    { line: 30, component: A.C2g },
    { line: 31, component: A.C2h },
    { line: 32, component: A.C2i },
    { line: 33, component: A.C2j },
    { line: 34, component: A.C2k },
    { line: 35, component: A.C2l },
    { line: 36, component: A.C2m },
    { line: 37, component: A.C2n },
    // 3. Amaterasu
    { line: 38, component: B.C3a },
    { line: 39, component: B.C3b },
    { line: 40, component: B.C3c },
    { line: 41, component: B.C3d },
    { line: 42, component: B.C3e },
    { line: 43, component: B.C3f },
    { line: 44, component: B.C3g },
    { line: 45, component: B.C3h },
    { line: 46, component: B.C3i },
    { line: 47, component: B.C3j },
    { line: 48, component: B.C3k },
    // 4. Tsukuyomi
    { line: 49, component: B.C4a },
    { line: 50, component: B.C4b },
    { line: 51, component: B.C4c },
    { line: 52, component: B.C4d },
    { line: 53, component: B.C4e },
    { line: 54, component: B.C4f },
    { line: 55, component: B.C4g },
    { line: 56, component: B.C4h },
    { line: 57, component: B.C4i },
    { line: 58, component: B.C4j },
    { line: 59, component: B.C4k },
    // 5. Kotoamatsukami
    { line: 60, component: B.C5a },
    { line: 61, component: B.C5b },
    { line: 62, component: B.C5c },
    { line: 63, component: B.C5d },
    { line: 64, component: B.C5e },
    { line: 65, component: B.C5f },
    { line: 66, component: B.C5g },
    { line: 67, component: B.C5h },
    // 6. Kamui
    { line: 68, component: B.C6a },
    { line: 69, component: B.C6b },
    { line: 70, component: B.C6c },
    { line: 71, component: B.C6d },
    { line: 72, component: B.C6e },
    { line: 73, component: B.C6f },
    { line: 74, component: B.C6g },
    { line: 75, component: B.C6h },
    { line: 76, component: B.C6i },
    // 7. Susanoo
    { line: 77, component: C.C7a },
    { line: 78, component: C.C7b },
    { line: 79, component: C.C7c },
    { line: 80, component: C.C7d },
    { line: 81, component: C.C7e },
    { line: 82, component: C.C7f },
    { line: 83, component: C.C7g },
    { line: 84, component: C.C7h },
    { line: 85, component: C.C7i },
    { line: 86, component: C.C7j },
    { line: 87, component: C.C7k },
    // 8. Izanagi and Izanami
    { line: 88, component: C.C8a },
    { line: 89, component: C.C8b },
    { line: 90, component: C.C8c },
    { line: 91, component: C.C8d },
    { line: 92, component: C.C8e },
    { line: 93, component: C.C8f },
    { line: 94, component: C.C8g },
    { line: 95, component: C.C8h },
    { line: 96, component: C.C8i },
    { line: 97, component: C.C8j },
    // 9. Chidori
    { line: 98, component: C.C9a },
    { line: 99, component: C.C9b },
    { line: 100, component: C.C9c },
    { line: 101, component: C.C9d },
    { line: 102, component: C.C9e },
    { line: 103, component: C.C9f },
    { line: 104, component: C.C9g },
    { line: 105, component: C.C9h },
    { line: 106, component: C.C9i },
    { line: 107, component: C.C9j },
    { line: 108, component: C.C9k },
    // 10. Sharingan vs Byakugan
    { line: 109, component: C.C10a },
    { line: 110, component: C.C10b },
    { line: 111, component: C.C10c },
    { line: 112, component: C.C10d },
    { line: 113, component: C.C10e },
    { line: 114, component: C.C10f },
    { line: 115, component: C.C10g },
    { line: 116, component: C.C10h },
    { line: 117, component: C.C10i },
    { line: 118, component: C.C10j },
    { line: 119, component: C.C10k },
    // 11. the price of power
    { line: 120, component: C.C11a },
    { line: 121, component: C.C11b },
    { line: 122, component: C.C11c },
    { line: 123, component: C.C11d },
    { line: 124, component: C.C11e },
    { line: 125, component: C.C11f },
    { line: 126, component: C.C11g },
    { line: 127, component: C.C11h },
    { outro: 20, component: Outro },
  ],
  musicHits: [
    { word: 'once', line: 0 },
    { word: 'Mangekyō', line: 24 },
    { word: 'Amaterasu', line: 38, boost: 1.5 },
    { word: 'Susanoo', line: 77, boost: 1.6 },
    { word: 'Rinnegan', line: 125, boost: 1.5 },
  ],
});

export default withPresenterAvatar(baseVideo, {
  config,
  timing: timing as Timing,
});
