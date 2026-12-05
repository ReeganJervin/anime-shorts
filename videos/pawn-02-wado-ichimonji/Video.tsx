// ANIME PAWN SHOP #2: WADO ICHIMONJI ("The Sword Worth More Than Gold")
// Uses don-film PyCairo engine when episode.characterArt === 'don' (reversible to 'code' in stories/anime-pawn-shop/pawn-02-wado-ichimonji.txt).
import { pawnAnimeEpisode } from '../../src/scenes/pawn-anime/PawnAnimeEpisode';
import { pawnDonVideo } from '../../src/scenes/pawn-don/PawnDonVideo';
import config from './config.json';
import episode from './episode.json';
import timing from './timing.json';

export default (episode as { characterArt?: string }).characterArt === 'don'
  ? pawnDonVideo({ config, timing, episode })
  : pawnAnimeEpisode({ config, timing, episode });
