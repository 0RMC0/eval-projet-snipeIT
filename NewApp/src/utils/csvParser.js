import Papa from 'papaparse';
import { 
  normalizeHeader, 
  normalizeDate, 
  normalizeNumber, 
  parseAssetList
} from './csvHelper.js';

/**
 * Normalise les guillemets simples utilisés comme délimiteurs en guillemets doubles
 * sans altérer les apostrophes à l'intérieur des mots.
 */
const normalizeQuotes = (text) => {
  if (!text) return '';
  return text
    .replace(/(^|[\n\r,;])\s*'/g, '$1"')
    .replace(/'\s*([\n\r,;]|$)/g, '"$1');
};

/**
 * Parseur de fichier CSV robuste utilisant Papa Parse et appliquant une normalisation stricte.
 * Retourne un tableau d'objets nettoyés avec des clés standardisées.
 */
export const parseCSV = (text) => {
  if (!text || !text.trim()) return [];

  const cleanedText = normalizeQuotes(text);

  const parsed = Papa.parse(cleanedText, {
    header: true,         // Utilise la première ligne pour les clés des objets
    skipEmptyLines: true, // Ignore les lignes entièrement vides
    dynamicTyping: false  // Désactivé pour nettoyer manuellement
  });

  if (parsed.errors && parsed.errors.length > 0) {
    console.warn('[csvParser] Alertes ou erreurs lors du parsing :', parsed.errors);
  }

  const data = parsed.data || [];
  if (data.length === 0) return [];

  // Détermination des clés d'origine et normalisées
  const rawKeys = Object.keys(data[0]);
  const normalizedKeyMap = {};
  rawKeys.forEach(k => {
    normalizedKeyMap[k] = normalizeHeader(k);
  });

  // Parcours et normalisation des données de chaque ligne
  return data.map(row => {
    const cleanRow = {};
    
    rawKeys.forEach(rawKey => {
      const targetKey = normalizedKeyMap[rawKey];
      let val = row[rawKey];
      
      // Nettoyer les guillemets simples/doubles résiduels autour de la valeur
      if (typeof val === 'string') {
        val = val.trim().replace(/^['"]|['"]$/g, '').trim();
      }

      // Traitements de normalisation spécifiques selon le champ cible
      if (targetKey === 'purchase_date' || targetKey === 'date') {
        cleanRow[targetKey] = normalizeDate(val);
      } else if (targetKey === 'purchase_cost' || targetKey === 'cost') {
        cleanRow[targetKey] = normalizeNumber(val);
      } else if (targetKey === 'items' || targetKey === 'assets') {
        cleanRow[targetKey] = parseAssetList(val);
      } else if (targetKey === 'status' || targetKey === 'statut') {
        cleanRow[targetKey] = val;
      } else {
        cleanRow[targetKey] = val;
      }
    });

    return cleanRow;
  });
};
