// ANIME PAWN SHOP #3: USOPP'S KABUTO ("The Slingshot of God Usopp")
// Uses don-film PyCairo engine when episode.characterArt === 'don' (reversible to 'code' in stories/anime-pawn-shop/pawn-03-usopp-kabuto.txt).
import { pawnAnimeEpisode } from '../../src/scenes/pawn-anime/PawnAnimeEpisode';
import { pawnDonVideo } from '../../src/scenes/pawn-don/PawnDonVideo';
import config from './config.json';
import episode from './episode.json';
import timing from './timing.json';

export default (episode as { characterArt?: string }).characterArt === 'don'
  ? pawnDonVideo({ config, timing, episode })
  : pawnAnimeEpisode({ config, timing, episode });
