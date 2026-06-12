import axios from 'axios';

const SNIPEIT_URL   = process.env.SNIPEIT_URL   || 'http://localhost:8000/api/v1';
const SNIPEIT_TOKEN = process.env.SNIPEIT_TOKEN  || '';

if (!SNIPEIT_TOKEN) {
  console.warn('[snipeClient] SNIPEIT_TOKEN absent du fichier .env — la vérification des assets sera ignorée.');
}

export const snipeClient = axios.create({
  baseURL: SNIPEIT_URL,
  headers: {
    Accept:        'application/json',
    'Content-Type': 'application/json',
    Authorization: `Bearer ${SNIPEIT_TOKEN}`
  },
  timeout: 5000
});

/**
 * Vérifie si un asset existe dans Snipe-IT par son asset_tag.
 * Retourne l'objet asset si trouvé, null sinon.
 */
export const findAssetByTag = async (tag) => {
  try {
    const res = await snipeClient.get('/hardware', { params: { search: tag } });
    const rows = res.data?.rows || [];
    return rows.find(a => a.asset_tag === tag) || null;
  } catch (err) {
    console.error(`[snipeClient] Erreur lors de la vérification de l'asset "${tag}":`, err.message);
    return null;
  }
};
