import { BrushSizePreset, ChallengeLevel, ColorSwatch } from '../types';

export const HERO_STUDIO_IMAGE =
  '/src/assets/images/studio_hero_backdrop_1796021232615.jpg';

export const CHALLENGE_TIME_SECONDS = 90;
export const STARTING_LIVES = 3;
export const POINTS_PER_CHALLENGE = 10;

export const PALETTE_COLORS: ColorSwatch[] = [
  { id: 'red', name: 'Red', hex: '#E53935' },
  { id: 'blue', name: 'Blue', hex: '#1E88E5' },
  { id: 'yellow', name: 'Yellow', hex: '#FDD835', isLight: true },
  { id: 'green', name: 'Green', hex: '#43A047' },
  { id: 'pink', name: 'Pink', hex: '#F06292' },
  { id: 'purple', name: 'Purple', hex: '#8E24AA' },
  { id: 'orange', name: 'Orange', hex: '#FB8C00' },
  { id: 'black', name: 'Black', hex: '#1E1A24' },
  { id: 'white', name: 'White', hex: '#FFFFFF', isLight: true },
  { id: 'brown', name: 'Brown', hex: '#795548' },
  { id: 'sky-blue', name: 'Sky Blue', hex: '#29B6F6' },
  { id: 'lavender', name: 'Lavender', hex: '#B39DDB', isLight: true },
  { id: 'peach', name: 'Peach', hex: '#FFAB91', isLight: true },
  { id: 'grey', name: 'Grey', hex: '#9E9E9E' },
  { id: 'gold', name: 'Gold', hex: '#D4AF37' },
  { id: 'maroon', name: 'Maroon', hex: '#800020' },
];

export const BRUSH_SIZES: Record<
  BrushSizePreset,
  { label: string; brushPx: number; pencilPx: number; eraserPx: number; dotPx: number }
> = {
  small: { label: 'Small', brushPx: 6, pencilPx: 2.5, eraserPx: 14, dotPx: 6 },
  medium: { label: 'Medium', brushPx: 15, pencilPx: 5, eraserPx: 28, dotPx: 11 },
  large: { label: 'Large', brushPx: 30, pencilPx: 9, eraserPx: 48, dotPx: 17 },
};

export const CHALLENGE_LEVELS: ChallengeLevel[] = [
  {
    level: 1,
    title: 'Paint a Beautiful Flower',
    shortTitle: 'Blooming Flower',
    prompt: 'Paint cheerful petals, a glowing center, and leafy green stems.',
    tip: 'Use the large brush to fill petals and the pencil for delicate details.',
    difficultyLabel: 'Beginner',
    referenceImage: '/src/assets/images/ref_flower_painting_1796021232852.jpg',
    guideId: 'flower',
    minColors: 2,
    minCoveragePercent: 2.0,
    minStrokes: 4,
    congratsTitle: 'Wonderful Flower!',
    congratsMessage: 'Your blooming petals brought the canvas to life. You earned +10 points!',
    suggestedColors: ['Pink', 'Lavender', 'Gold', 'Green'],
  },
  {
    level: 2,
    title: 'Paint a Colourful Butterfly',
    shortTitle: 'Colourful Butterfly',
    prompt: 'Create vibrant, patterned wings with graceful antennae and symmetry.',
    tip: 'Mix at least 3 colours across the upper and lower wings for extra vibrancy.',
    difficultyLabel: 'Intermediate',
    referenceImage: '/src/assets/images/ref_butterfly_painting_1796021234395.jpg',
    guideId: 'butterfly',
    minColors: 3,
    minCoveragePercent: 3.5,
    minStrokes: 7,
    congratsTitle: 'Brilliant Butterfly!',
    congratsMessage: 'Those colourful wings are ready to take flight. You earned +10 points!',
    suggestedColors: ['Purple', 'Pink', 'Sky Blue', 'Gold'],
  },
  {
    level: 3,
    title: 'Paint a Beautiful Nature Landscape',
    shortTitle: 'Nature Landscape',
    prompt: 'Paint rolling hills, a bright golden sun, sky, trees, and a winding river.',
    tip: 'Layer sky blue, green hills, gold sunshine, and brown trunks using at least 4 colours.',
    difficultyLabel: 'Master Studio',
    referenceImage: '/src/assets/images/ref_landscape_painting_1796021235389.jpg',
    guideId: 'landscape',
    minColors: 4,
    minCoveragePercent: 5.5,
    minStrokes: 10,
    congratsTitle: 'Masterpiece Landscape!',
    congratsMessage: 'You painted an entire serene world from sky to river. You earned +10 points!',
    suggestedColors: ['Sky Blue', 'Green', 'Gold', 'Brown', 'Blue'],
  },
];
