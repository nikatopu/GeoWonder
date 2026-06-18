import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'GeoWonder',
    short_name: 'GeoWonder',
    description: 'Unforgettable Tours in Georgia',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#6B7D47',
    icons: [
      { src: '/icon.png', sizes: '192x192', type: 'image/png' },
      { src: '/geowonder-round.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
