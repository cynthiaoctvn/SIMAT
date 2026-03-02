const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

if (!API_BASE_URL) {
  console.warn('VITE_API_BASE_URL is not defined');
}

export default API_BASE_URL;