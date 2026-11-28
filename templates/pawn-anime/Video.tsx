// ANIME PAWN SHOP: one episode, drawn in code (src/scenes/pawn-anime). Everything episode-specific is in
// episode.json. Copy this file unchanged into videos/<video>/.
import { pawnAnimeEpisode } from '../../src/scenes/pawn-anime/PawnAnimeEpisode';
import config from './config.json';
import episode from './episode.json';
import timing from './timing.json';

export default pawnAnimeEpisode({ config, timing, episode });
