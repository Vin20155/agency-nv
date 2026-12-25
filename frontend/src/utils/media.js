const STORAGE_BASE = import.meta.env.VITE_STORAGE_URL || '/storage';

export function resolveMediaUrl(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const clean = path.replace(/^\/+/, '');
  if (clean.startsWith('storage/')) {
    return `/${clean}`;
  }
  return `${STORAGE_BASE.replace(/\/+$/, '')}/${clean}`;
}
