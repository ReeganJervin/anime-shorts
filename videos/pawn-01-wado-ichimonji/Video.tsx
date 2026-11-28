// ANIME PAWN SHOP #1: WADO ICHIMONJI ("The Sword Worth More Than Gold")
// Drawn in code (src/scenes/pawn-anime). Everything episode-specific is in episode.json: see templates/pawn-anime/README.txt.
import { pawnAnimeEpisode } from '../../src/scenes/pawn-anime/PawnAnimeEpisode';
import config from './config.json';
import episode from './episode.json';
import timing from './timing.json';

export default pawnAnimeEpisode({ config, timing, episode });
