import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Veyra — Creative digital studio',
    short_name: 'Veyra',
    description:
      'Veyra is a creative digital studio designing and building high-performance websites, products, and brand experiences.',
    start_url: '/',
    display: 'standalone',
    background_color: '#050808',
    theme_color: '#050808',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
  };
}
