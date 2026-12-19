import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Veyra Studio by Jashan and Piyush',
    short_name: 'Veyra',
    description:
      'Veyra Studio (Veyra) is a creative technology studio by Jashan and Piyush, building websites, products, and digital experiences.',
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
      {
        src: '/og-veyra.png',
        sizes: '1200x630',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}
