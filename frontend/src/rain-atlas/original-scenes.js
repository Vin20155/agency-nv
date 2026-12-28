import { createNeon, createDusk } from './original-reference';

export const scenes = [
  { id: 'tokyo', name: 'Tokyo', caption: 'The city after dark', accent: '#e1e9da', image: 'https://media.prettysites.io/products/rain-atlas/v1/assets/tokyo.jpg' },
  { id: 'neon', name: 'Neon', caption: 'A sea of distant lights', accent: '#d6e3fa', generate: createNeon },
  { id: 'dusk', name: 'Dusk', caption: 'The last light of day', accent: '#f0d2bc', generate: createDusk },
];
const cache = new Map();
export function getSceneAsset(scene) {
  if (!cache.has(scene.id)) {
    const asset = scene.generate ? Promise.resolve().then(() => {
      const image = scene.generate();
      return { image, preview: image.toDataURL('image/png') };
    }) : new Promise((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.onload = () => resolve({ image, preview: scene.image });
      image.onerror = () => reject(new Error('Scene unavailable'));
      // Keep the CORS texture request separate from ordinary UI image caches.
      image.src = scene.image + '?texture=1';
    });
    cache.set(scene.id, asset.catch(error => { cache.delete(scene.id); throw error; }));
  }
  return cache.get(scene.id);
}
