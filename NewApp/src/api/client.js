import axios from 'axios';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
const SNIPEIT_TOKEN = import.meta.env.VITE_SNIPEIT_API_TOKEN;

if (!SNIPEIT_TOKEN) {
  console.error('[client] VITE_SNIPEIT_API_TOKEN est absent du fichier .env. L\'API Snipe-IT ne fonctionnera pas.');
}

// Backend Axios instance
export const backendApi = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Snipe-IT Axios instance — proxy Vite '/api-snipe' -> http://localhost:8000/api/v1
export const snipeApi = axios.create({
  baseURL: '/api-snipe',
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${SNIPEIT_TOKEN}`
  }
});

export default { backendApi, snipeApi };
