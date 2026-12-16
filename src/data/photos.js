/**
 * Polaroid gallery items.
 * Replace `src` with your real WebP/JPG photos in `public/images/` anytime!
 * Right now they point to bespoke illustrated SVG keepsakes in `public/images/`
 * so the site looks complete and dreamy out of the box.
 */
const BASE = import.meta.env.BASE_URL || '/';
const assetUrl = (path) => `${BASE}${path.replace(/^\/+/, '')}`;

export const MEMORY_PHOTOS = [
  {
    id: 'm1',
    src: assetUrl('images/memory-1.svg'),
    alt: 'First spark illustration under starry pink sky',
    caption: 'The day everything felt a little brighter ✨',
    date: 'Chapter 01',
    story: 'I still remember noticing how effortless it felt just talking to you. Time forgot to move.',
    tilt: -4,
  },
  {
    id: 'm2',
    src: assetUrl('images/memory-2.svg'),
    alt: 'Coffee cups and sweet conversation',
    caption: 'Endless talks & warm coffee ☕',
    date: 'Chapter 02',
    story: 'Two cups, a hundred laughs, and me secretly hoping the evening would never end.',
    tilt: 3,
  },
  {
    id: 'm3',
    src: assetUrl('images/memory-3.svg'),
    alt: 'Laughing under fairy lights',
    caption: 'My favourite sound: your laugh 💕',
    date: 'Chapter 03',
    story: 'Whenever you laugh at something silly, that is honestly my favourite sight in the world.',
    tilt: -3,
  },
  {
    id: 'm4',
    src: assetUrl('images/memory-4.svg'),
    alt: 'Rose petals and sunset walk',
    caption: 'Blush skies & quiet walks 🌸',
    date: 'Chapter 04',
    story: 'Even walking without a destination feels like my favourite place when you are beside me.',
    tilt: 4,
  },
  {
    id: 'm5',
    src: assetUrl('images/memory-5.svg'),
    alt: 'Late night text messages with hearts',
    caption: 'Every late-night "reached home?" 💌',
    date: 'Chapter 05',
    story: 'You care in the gentlest ways, and it means more to me than I ever say out loud.',
    tilt: -2,
  },
  {
    id: 'm6',
    src: assetUrl('images/memory-6.svg'),
    alt: 'Two hearts glowing together',
    caption: 'Right here, right now — Us 💖',
    date: 'Today',
    story: 'All roads led to this page, and this question waiting just ahead for you.',
    tilt: 3,
  },
];

