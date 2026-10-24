import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'GeoWonder',
    short_name: 'GeoWonder',
    description: 'Private, customizable tours and local guides in Georgia',
    start_url: '/',
    display: 'standalone',
    background_color: '#f8f4e9',
    theme_color: '#375E41',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
