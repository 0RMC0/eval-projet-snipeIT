/**
 * Normalise les clés des en-têtes pour correspondre aux propriétés attendues par le système.
 * Exemples :
 * - "Asset Tag" ou "asset_tag" ou "ASSET-TAG" -> "asset_tag"
 * - "Purchase Date" ou "Date Achat" -> "purchase_date"
 * - "Purchase Cost" ou "Cout" -> "purchase_cost"
 * - "Serial Number" ou "Serial" -> "serial"
 * - "Items" ou "Equipements" ou "Assets" -> "items"
 * - "Num_Ticket" ou "Num Ticket" ou "N° Ticket" -> "num_ticket"
 * - "Titre" ou "Title" -> "title"
 */
export const normalizeHeader = (header) => {
  if (!header) return '';
  const clean = header
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Supprime les accents (ex: N° -> n, Coût -> cout)
    .replace(/[^a-z0-9_\s-]/g, '') // Supprime les caractères spéciaux sauf espaces et tirets
    .replace(/[\s-]+/g, '_'); // Remplace espaces et tirets par des underscores

  // Mapping explicite vers nos clés de données internes
  const mappings = {
    // Éléments (Assets)
    asset_tag: 'asset_tag',
    tag: 'asset_tag',
    asset: 'asset_tag',
    serial: 'serial',
    serial_number: 'serial',
    name: 'name',
    nom: 'name',
    company: 'company',
    entreprise: 'company',
    department: 'department',
    departement: 'department',
    user: 'user',
    utilisateur: 'user',
    email: 'email',
    category: 'category',
    categorie: 'category',
    manufacturer: 'manufacturer',
    fabricant: 'manufacturer',
    model: 'model',
    modele: 'model',
    status: 'status',
    statut: 'status',
    purchase_date: 'purchase_date',
    date_achat: 'purchase_date',
    date_dachat: 'purchase_date',
    date_d_achat: 'purchase_date',
    date: 'purchase_date',
    purchase_cost: 'purchase_cost',
    cost: 'purchase_cost',
    cout: 'purchase_cost',
    prix: 'purchase_cost',

    // Tickets
    num_ticket: 'num_ticket',
    numero_ticket: 'num_ticket',
    ticket_num: 'num_ticket',
    title: 'title',
    titre: 'title',
    description: 'description',
    priority: 'priority',
    priorite: 'priority',
    items: 'items',
    assets: 'items',
    equipements: 'items'
  };

  return mappings[clean] || clean;
};

/**
 * Nettoie et extrait un tableau de tags d'assets à partir d'une chaîne
 * pouvant contenir des crochets, des guillemets égarés, des espaces ou du JSON.
 * Exemples :
 * - "[TAG-1, TAG-2]" -> ["TAG-1", "TAG-2"]
 * - "TAG-1,TAG-2" -> ["TAG-1", "TAG-2"]
 * - "'TAG-1','TAG-2'" -> ["TAG-1", "TAG-2"]
 * - "TAG-1" -> ["TAG-1"]
 * - "" ou null -> []
 */
export const parseAssetList = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val.map(v => v.trim()).filter(Boolean);

  let str = String(val).trim();

  // Supprime les crochets d'un éventuel tableau [TAG-1, TAG-2]
  if (str.startsWith('[') && str.endsWith(']')) {
    str = str.slice(1, -1);
  }

  // Sépare par des virgules ou points-virgules
  const parts = str.split(/[,;]/);

  return parts
    .map(part => {
      // Enlève les guillemets simples/doubles autour de chaque tag
      return part.trim().replace(/^['"]|['"]$/g, '').trim();
    })
    .filter(Boolean);
};

/**
 * Normalise les dates au format standard Snipe-IT : YYYY-MM-DD
 * Gère les formats : DD/MM/YYYY, MM/DD/YYYY, YYYY-MM-DD
 */
export const normalizeDate = (dateStr) => {
  if (!dateStr) return null;
  const clean = String(dateStr).trim();
  if (!clean) return null;

  // Format YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    return clean;
  }

  // Format DD/MM/YYYY ou MM/DD/YYYY avec séparateurs "/" ou "-"
  const parts = clean.split(/[\/\-]/);
  if (parts.length === 3) {
    const p0 = parts[0].padStart(2, '0');
    const p1 = parts[1].padStart(2, '0');
    const p2 = parts[2];

    // Détermine si p2 est l'année (ex: 2026)
    if (p2.length === 4) {
      // On assume DD/MM/YYYY par défaut (courant en FR).
      // Si p0 > 12, c'est forcément le jour. Si p1 > 12, c'est le mois.
      const val0 = parseInt(p0, 10);
      const val1 = parseInt(p1, 10);
      
      if (val0 > 12) {
        // p0 = Jour, p1 = Mois
        return `${p2}-${p1}-${p0}`;
      } else if (val1 > 12) {
        // p0 = Mois, p1 = Jour (format US)
        return `${p2}-${p0}-${p1}`;
      } else {
        // Par défaut, format FR : Jour/Mois/Année
        return `${p2}-${p1}-${p0}`;
      }
    }
    
    // Détermine si p0 est l'année (ex: 2026/MM/DD)
    if (p0.length === 4) {
      return `${p0}-${p1}-${p2}`;
    }
  }

  return clean; // Retourne tel quel en dernier recours
};

/**
 * Nettoie les nombres (coûts, prix) des symboles de devises, des espaces de milliers,
 * et unifie le séparateur décimal à "."
 * Exemples :
 * - "1 500,50 €" -> 1500.50
 * - "$1,200.00" -> 1200.00
 * - "450" -> 450.00
 */
export const normalizeNumber = (numStr) => {
  if (numStr === null || numStr === undefined) return null;
  let clean = String(numStr).trim();
  if (!clean) return null;

  // Supprime les devises (€, $, £) et autres lettres
  clean = clean.replace(/[€$£a-zA-Z]/g, '').trim();

  // S'il y a à la fois des points et des virgules (ex: 1,500.00 ou 1.500,00)
  const hasComma = clean.includes(',');
  const hasDot = clean.includes('.');

  if (hasComma && hasDot) {
    // Si la virgule est après le point (ex: 1.500,00) -> style européen
    if (clean.indexOf(',') > clean.indexOf('.')) {
      clean = clean.replace(/\./g, '').replace(',', '.');
    } else {
      // Style américain/anglais (ex: 1,500.00)
      clean = clean.replace(/,/g, '');
    }
  } else if (hasComma) {
    // S'il n'y a qu'une virgule :
    // Si elle sépare 2 ou 1 chiffre à la fin (ex: 1500,50), c'est une décimale.
    // Si c'est juste un séparateur de milliers sans décimales (ex: 1,500), on la retire.
    const parts = clean.split(',');
    if (parts[parts.length - 1].length <= 2) {
      clean = clean.replace(',', '.');
    } else {
      clean = clean.replace(/,/g, '');
    }
  }

  // Retire tous les espaces de milliers restants (ex: 1 500.50)
  clean = clean.replace(/\s/g, '');

  const val = parseFloat(clean);
  return isNaN(val) ? null : val;
};



