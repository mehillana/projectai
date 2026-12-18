// Fons d'imatge de l'espai de treball. S'importen perquè Vite els inclogui a la compilació.
import alabasterImg from '../assets/images/wallpaper_alabaster_silk_1796822853826.jpg';
import cosmicPearlImg from '../assets/images/wallpaper_cosmic_pearl_1796822856420.jpg';
import quartzImg from '../assets/images/wallpaper_quartz_studio_1796822854373.jpg';
import obsidianImg from '../assets/images/wallpaper_obsidian_mercury_1796822858804.jpg';
import nocturnalImg from '../assets/images/backdrop_nocturnal_ribbons_1796754355202.jpg';
import type { BackdropTheme } from './projectaiStore';

export const PROJECTAI_BACKDROPS: BackdropTheme[] = [
  {
    id: 'blank',
    name: 'Blanc Pur',
    imageUrl: '',
    isDark: false,
    accentHex: '#64748b',
  },
  {
    id: 'alabaster',
    name: 'Ondulacions Alabastre',
    imageUrl: alabasterImg,
    isDark: false,
    accentHex: '#475569',
  },
  {
    id: 'cosmic_pearl',
    name: 'Galàxia Perla',
    imageUrl: cosmicPearlImg,
    isDark: false,
    accentHex: '#475569',
  },
  {
    id: 'quartz',
    name: 'Cristalls de Quars',
    imageUrl: quartzImg,
    isDark: false,
    accentHex: '#64748b',
  },
  {
    id: 'obsidian',
    name: 'Mercuri Fosc',
    imageUrl: obsidianImg,
    isDark: true,
    accentHex: '#e2e8f0',
  },
  {
    id: 'nocturnal',
    name: 'Atri Nocturn',
    imageUrl: nocturnalImg,
    isDark: true,
    accentHex: '#f59e0b',
  },
];
