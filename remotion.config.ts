import fs from 'node:fs';
import { Config } from '@remotion/cli/config';

// Remotion's bundled headless browser can fail to start from long Windows paths.
// If Chrome is installed, render with it instead.
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find((p) => fs.existsSync(p));
if (chrome) Config.setBrowserExecutable(chrome);

// 3D scenes (src/three) need the GPU-backed WebGL renderer, otherwise frames render black or very slowly.
Config.setChromiumOpenGlRenderer('angle');
