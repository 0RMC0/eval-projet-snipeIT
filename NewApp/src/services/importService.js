import { snipeApi } from '../api/client.js';
import { parseFullName, formatToSnipeDate } from '../utils/formatters.js';

export const importElementsCSV = async (csvData, onProgress) => {
  // Local caches to avoid duplicate lookups/creations
  const cache = {
    companies: {},
    departments: {},
    users: {},
    categories: {},
    manufacturers: {},
    models: {},
    statuslabels: {}
  };

  const totalRows = csvData.length;
  let successCount = 0;
  let errorCount = 0;
  const logMessages = [];

  const log = (type, text) => {
    console.log(`[${type}] ${text}`);
    logMessages.push({ type, text });
  };

  // Helper: Find or Create an entity in Snipe-IT
  const findOrCreate = async (endpoint, name, createFn, cacheType) => {
    const cleanName = name?.trim();
    if (!cleanName) return null;

    if (cache[cacheType][cleanName]) {
      return cache[cacheType][cleanName];
    }

    try {
      // 1. Search for existing entity
      const res = await snipeApi.get(`/${endpoint}`, { params: { search: cleanName } });
      const rows = res.data?.rows || [];
      const found = rows.find(r => r.name?.toLowerCase() === cleanName.toLowerCase() || r.email?.toLowerCase() === cleanName.toLowerCase());
      
      if (found) {
        cache[cacheType][cleanName] = found.id;
        return found.id;
      }

      // 2. Create if not found
      const newEntity = await createFn(cleanName);
      const newId = newEntity.id;
      cache[cacheType][cleanName] = newId;
      log('success', `Création ${cacheType} : "${cleanName}" (ID: ${newId})`);
      return newId;
    } catch (err) {
      log('error', `Erreur lors de la recherche/création de ${cacheType} "${cleanName}": ${err.message}`);
      throw err;
    }
  };

  for (let i = 0; i < totalRows; i++) {
    const row = csvData[i];
    const rowNum = i + 1;
    log('header', `Traitement de la ligne ${rowNum}/${totalRows} : ${row.asset_tag} (${row.name || ''})`);

    try {
      if (!row.asset_tag) {
        throw new Error('Asset tag manquant');
      }

      // 1. Company
      let companyId = null;
      if (row.company) {
        companyId = await findOrCreate('companies', row.company, async (name) => {
          const res = await snipeApi.post('/companies', { name });
          return res.data?.payload || res.data;
        }, 'companies');
      }

      // 2. Department
      let deptId = null;
      if (row.department) {
        deptId = await findOrCreate('departments', row.department, async (name) => {
          const res = await snipeApi.post('/departments', { 
            name, 
            company_id: companyId 
          });
          return res.data?.payload || res.data;
        }, 'departments');
      }

      // 3. User
      let userId = null;
      if (row.user) {
        const userEmail = row.email || `${row.user.toLowerCase().replace(/\s+/g, '.')}@ituniversity.mg`;
        userId = await findOrCreate('users', userEmail, async () => {
          const { first_name, last_name } = parseFullName(row.user);
          const username = userEmail.split('@')[0];
          const payload = {
            first_name,
            last_name,
            username,
            email: userEmail,
            password: 'Password123!',
            password_confirmation: 'Password123!',
            activated: true,
            company_id: companyId,
            department_id: deptId
          };
          const res = await snipeApi.post('/users', payload);
          return res.data?.payload || res.data;
        }, 'users');
      }

      // 4. Category
      let categoryId = null;
      if (row.category) {
        categoryId = await findOrCreate('categories', row.category, async (name) => {
          const res = await snipeApi.post('/categories', { 
            name, 
            category_type: 'asset',
            use_default_eula: 0
          });
          return res.data?.payload || res.data;
        }, 'categories');
      }

      // 5. Manufacturer
      let manufacturerId = null;
      if (row.manufacturer) {
        manufacturerId = await findOrCreate('manufacturers', row.manufacturer, async (name) => {
          const res = await snipeApi.post('/manufacturers', { name });
          return res.data?.payload || res.data;
        }, 'manufacturers');
      }

      // 6. Model
      let modelId = null;
      if (row.model) {
        const modelKey = `${row.model} (${row.manufacturer || 'Generic'})`;
        if (cache.models[modelKey]) {
          modelId = cache.models[modelKey];
        } else {
          // Search model
          const res = await snipeApi.get('/models', { params: { search: row.model } });
          const rows = res.data?.rows || [];
          const found = rows.find(r => r.name?.toLowerCase() === row.model.toLowerCase());

          if (found) {
            modelId = found.id;
            cache.models[modelKey] = modelId;
          } else {
            // Create model
            if (!categoryId) {
              categoryId = await findOrCreate('categories', 'Hardware', async (name) => {
                const res = await snipeApi.post('/categories', { name, category_type: 'asset' });
                return res.data?.payload || res.data;
              }, 'categories');
            }
            const payload = {
              name: row.model,
              category_id: categoryId,
              manufacturer_id: manufacturerId,
              show_in_model_list: true
            };
            const modelRes = await snipeApi.post('/models', payload);
            modelId = modelRes.data?.payload?.id || modelRes.data?.id;
            cache.models[modelKey] = modelId;
            log(`Creation modele : "${row.model}" (ID: ${modelId})`);
          }
        }
      }

      // 7. Status Label
      let statusId = null;
      if (row.status) {
        statusId = await findOrCreate('statuslabels', row.status, async (name) => {
          let type = 'deployable';
          if (name.toLowerCase().includes('pending')) type = 'pending';
          if (name.toLowerCase().includes('archived')) type = 'archived';
          
          const res = await snipeApi.post('/statuslabels', { 
            name, 
            type,
            notes: 'Import automatique NewAPP'
          });
          return res.data?.payload || res.data;
        }, 'statuslabels');
      }

      // 8. Asset (Hardware)
      const assetCheckRes = await snipeApi.get('/hardware', { params: { search: row.asset_tag } });
      const assetRows = assetCheckRes.data?.rows || [];
      const existingAsset = assetRows.find(a => a.asset_tag === row.asset_tag);

      let assetId = null;
      const assetPayload = {
        asset_tag: row.asset_tag,
        serial: row.serial || null,
        name: row.name || `${row.category} - ${row.manufacturer}`,
        model_id: modelId,
        status_id: statusId,
        company_id: companyId,
        purchase_date: formatToSnipeDate(row.purchase_date),
        purchase_cost: row.purchase_cost ? parseFloat(row.purchase_cost) : null
      };

      if (existingAsset) {
        log('info', `L'élément ${row.asset_tag} existe déjà. Mise à jour...`);
        await snipeApi.put(`/hardware/${existingAsset.id}`, assetPayload);
        assetId = existingAsset.id;
        log('success', `Élément ${row.asset_tag} mis à jour (ID: ${assetId})`);
      } else {
        const createRes = await snipeApi.post('/hardware', assetPayload);
        assetId = createRes.data?.payload?.id || createRes.data?.id;
        log('success', `Élément ${row.asset_tag} créé avec succès (ID: ${assetId})`);
      }

      // 9. Checkout if status is "Deployed" and user is specified
      if (row.status?.toLowerCase() === 'deployed' && userId && assetId) {
        log('info', `Attribution de l'élément ${row.asset_tag} à l'utilisateur ${row.user}...`);
        try {
          await snipeApi.post(`/hardware/${assetId}/checkout`, {
            checkout_to_type: 'user',
            assigned_user: userId,
            note: 'Attribution automatique lors de l\'import'
          });
          log('success', `Élément ${row.asset_tag} attribué à ID: ${userId}`);
        } catch (checkoutErr) {
          log('warning', `Avertissement : échec de l'attribution (l'élément est peut-être déjà attribué) : ${checkoutErr.message}`);
        }
      }

      successCount++;
    } catch (err) {
      errorCount++;
      log('error', `Erreur lors du traitement de la ligne ${rowNum} (${row.asset_tag}): ${err.response?.data?.message || err.message}`);
    }

    if (onProgress) {
      onProgress(Math.round(((i + 1) / totalRows) * 100), successCount, errorCount, logMessages);
    }
  }

  return { successCount, errorCount, logMessages };
};
