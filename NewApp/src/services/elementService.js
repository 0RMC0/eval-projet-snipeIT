import { snipeApi } from '../api/client.js';

export const getElements = async (limit = 500) => {
  const res = await snipeApi.get('/hardware', { params: { limit } });
  return res.data?.rows || [];
};

export const getElementByTag = async (tag) => {
  const res = await snipeApi.get('/hardware', { params: { search: tag } });
  const rows = res.data?.rows || [];
  return rows.find(a => a.asset_tag === tag) || null;
};
