export interface HeroVideoChapter {
  id: string;
  index: string;
  label: string;
  title: string;
  subtitle: string;
  coords: string;
  region: string;
  /**
   * Swap these URLs with custom 4K Gujarat drone clips (.mp4 / HLS) anytime.
   * When an external stream is empty, blocked, or offline, the hero smoothly
   * animates the high-resolution local cinema still fallback with Ken Burns motion.
   */
  videoUrl: string;
  posterUrl: string;
  fallbackPlaceId: string;
  ctaLabel: string;
  targetPresetId: string;
}

export const EDITORIAL_IMAGES = {
  whiteRann: '/src/assets/images/hero_white_rann_1797797059781.jpg',
  girForest: '/src/assets/images/hero_gir_forest_1797797062005.jpg',
  raniKiVav: '/src/assets/images/hero_rani_ki_vav_1797797062241.jpg',
  saurashtraCoast: '/src/assets/images/hero_saurashtra_coast_1797797061885.jpg',
  narmadaValley: '/src/assets/images/hero_narmada_valley_1797797062605.jpg',
  rannStars: '/src/assets/images/spotlight_rann_stars_1797797063782.jpg',
  healCourtyard: '/src/assets/images/heal_courtyard_atrium_1797799163500.jpg',
} as const;

export const VIDEO_ASSETS: HeroVideoChapter[] = [
  {
    id: 'white-rann',
    index: '01',
    label: 'White Rann',
    title: 'White Rann of Kutch',
    subtitle:
      'Endless hexagonal salt crust turning blush-gold at dusk and silver under the winter moon.',
    coords: '23.81° N, 69.52° E',
    region: 'Kutch',
    videoUrl: '',
    posterUrl: EDITORIAL_IMAGES.whiteRann,
    fallbackPlaceId: 'white-rann-dhordo',
    ctaLabel: 'Build Your Road Trip',
    targetPresetId: 'rann-crafts-4d',
  },
  {
    id: 'gir-national-park',
    index: '02',
    label: 'Gir Forest',
    title: 'Gir National Park',
    subtitle:
      'The last dry-deciduous sanctuary of the wild Asiatic lion, tracked along misty morning teak trails.',
    coords: '21.12° N, 70.82° E',
    region: 'Saurashtra',
    videoUrl: '',
    posterUrl: EDITORIAL_IMAGES.girForest,
    fallbackPlaceId: 'sasan-gir',
    ctaLabel: 'Build Your Road Trip',
    targetPresetId: 'gir-forts-5d',
  },
  {
    id: 'unesco-heritage',
    index: '03',
    label: 'UNESCO Heritage',
    title: 'Rani ki Vav & Dholavira',
    subtitle:
      'Seven subterranean sandstone galleries carved like an inverted temple beside Harappan stone reservoirs.',
    coords: '23.85° N, 72.10° E',
    region: 'Central & Heritage',
    videoUrl: '',
    posterUrl: EDITORIAL_IMAGES.raniKiVav,
    fallbackPlaceId: 'rani-ki-vav',
    ctaLabel: 'Build Your Road Trip',
    targetPresetId: 'heritage-stepwells-4d',
  },
  {
    id: 'saurashtra-coast',
    index: '04',
    label: 'Coastal NH 51',
    title: 'Saurashtra Coastal Highway',
    subtitle:
      'Sun-bleached limestone cliffs, Blue Flag lagoons, and empty Portuguese sea forts along the Arabian Sea.',
    coords: '22.33° N, 68.95° E',
    region: 'Saurashtra',
    videoUrl: '',
    posterUrl: EDITORIAL_IMAGES.saurashtraCoast,
    fallbackPlaceId: 'diu-fort',
    ctaLabel: 'Build Your Road Trip',
    targetPresetId: 'ahm-diu-7d',
  },
  {
    id: 'narmada-valley',
    index: '05',
    label: 'Narmada Valley',
    title: 'Statue of Unity & Narmada',
    subtitle:
      'Emerald Satpura ridges wrapping the Narmada gorge at dawn around the world’s tallest statue.',
    coords: '21.83° N, 73.71° E',
    region: 'South & Narmada',
    videoUrl: '',
    posterUrl: EDITORIAL_IMAGES.narmadaValley,
    fallbackPlaceId: 'statue-of-unity',
    ctaLabel: 'Build Your Road Trip',
    targetPresetId: 'narmada-monsoon-4d',
  },
];
