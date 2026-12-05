// ANIME PAWN SHOP #3 — 3D EDITION: USOPP'S KABUTO
// Procedural Three.js Pawn Shop + "World Inside Kabuto" Enies Lobby fly-through diorama.
import { pawnKabuto3D } from '../../src/scenes/pawn-three/PawnKabuto3D';
import config from './config.json';
import episode from './episode.json';
import timing from './timing.json';

export default pawnKabuto3D({ config, timing, episode });
