import { snipeApi } from '../api/client.js';

// ============================================================================
// SNIPE-IT API SERVICE
// All Snipe-IT API calls for asset management
// ============================================================================

// ============================================================================
// ASSETS - Get, List, Search
// ============================================================================

/** Get all assets from Snipe-IT */
export const getAllAssets = async (options = {}) => {
  try {
    const params = {
      limit: options.limit || 500,
      offset: options.offset || 0,
      ...options
    };
    
    const res = await snipeApi.get('/hardware', { params });
    return res.data?.data || [];
  } catch (error) {
    console.error('[snipeItService] Error fetching assets:', error.message);
    throw error;
  }
};

/** Get a single asset by ID */
export const getAssetById = async (assetId) => {
  try {
    const res = await snipeApi.get(`/hardware/${assetId}`);
    return res.data;
  } catch (error) {
    console.error(`[snipeItService] Error fetching asset ${assetId}:`, error.message);
    throw error;
  }
};

/** Search for an asset by tag */
export const searchAssetByTag = async (assetTag) => {
  try {
    const params = {
      search: assetTag,
      limit: 1
    };
    
    const res = await snipeApi.get('/hardware', { params });
    const assets = res.data?.data || [];
    
    if (assets.length > 0) {
      // Find exact match
      const exactMatch = assets.find(a => a.asset_tag === assetTag);
      return exactMatch || assets[0];
    }
    return null;
  } catch (error) {
    console.error(`[snipeItService] Error searching asset ${assetTag}:`, error.message);
    throw error;
  }
};

/** Get assets by status */
export const getAssetsByStatus = async (status) => {
  try {
    const params = {
      status: status,
      limit: 500
    };
    
    const res = await snipeApi.get('/hardware', { params });
    return res.data?.data || [];
  } catch (error) {
    console.error(`[snipeItService] Error fetching assets by status ${status}:`, error.message);
    throw error;
  }
};

/** Get assets by category */
export const getAssetsByCategory = async (categoryId) => {
  try {
    const params = {
      category_id: categoryId,
      limit: 500
    };
    
    const res = await snipeApi.get('/hardware', { params });
    return res.data?.data || [];
  } catch (error) {
    console.error(`[snipeItService] Error fetching assets by category ${categoryId}:`, error.message);
    throw error;
  }
};

// ============================================================================
// ASSETS - Create, Update, Delete
// ============================================================================

/** Create an asset */
export const createAsset = async (assetData) => {
  try {
    const res = await snipeApi.post('/hardware', assetData);
    return res.data;
  } catch (error) {
    console.error('[snipeItService] Error creating asset:', error.message);
    throw error;
  }
};

/** Update an asset */
export const updateAsset = async (assetId, updateData) => {
  try {
    const res = await snipeApi.put(`/hardware/${assetId}`, updateData);
    return res.data;
  } catch (error) {
    console.error(`[snipeItService] Error updating asset ${assetId}:`, error.message);
    throw error;
  }
};

/** Delete an asset */
export const deleteAsset = async (assetId) => {
  try {
    const res = await snipeApi.delete(`/hardware/${assetId}`);
    return res.data;
  } catch (error) {
    console.error(`[snipeItService] Error deleting asset ${assetId}:`, error.message);
    throw error;
  }
};

// ============================================================================
// CATEGORIES
// ============================================================================

/** Get all categories */
export const getCategories = async () => {
  try {
    const params = { limit: 500 };
    const res = await snipeApi.get('/categories', { params });
    return res.data?.data || [];
  } catch (error) {
    console.error('[snipeItService] Error fetching categories:', error.message);
    throw error;
  }
};

/** Get category by ID */
export const getCategoryById = async (categoryId) => {
  try {
    const res = await snipeApi.get(`/categories/${categoryId}`);
    return res.data;
  } catch (error) {
    console.error(`[snipeItService] Error fetching category ${categoryId}:`, error.message);
    throw error;
  }
};

// ============================================================================
// MANUFACTURERS
// ============================================================================

/** Get all manufacturers */
export const getManufacturers = async () => {
  try {
    const params = { limit: 500 };
    const res = await snipeApi.get('/manufacturers', { params });
    return res.data?.data || [];
  } catch (error) {
    console.error('[snipeItService] Error fetching manufacturers:', error.message);
    throw error;
  }
};

/** Get manufacturer by ID */
export const getManufacturerById = async (manufacturerId) => {
  try {
    const res = await snipeApi.get(`/manufacturers/${manufacturerId}`);
    return res.data;
  } catch (error) {
    console.error(`[snipeItService] Error fetching manufacturer ${manufacturerId}:`, error.message);
    throw error;
  }
};

// ============================================================================
// LOCATIONS
// ============================================================================

/** Get all locations */
export const getLocations = async () => {
  try {
    const params = { limit: 500 };
    const res = await snipeApi.get('/locations', { params });
    return res.data?.data || [];
  } catch (error) {
    console.error('[snipeItService] Error fetching locations:', error.message);
    throw error;
  }
};

/** Get location by ID */
export const getLocationById = async (locationId) => {
  try {
    const res = await snipeApi.get(`/locations/${locationId}`);
    return res.data;
  } catch (error) {
    console.error(`[snipeItService] Error fetching location ${locationId}:`, error.message);
    throw error;
  }
};

// ============================================================================
// USERS
// ============================================================================

/** Get all users */
export const getUsers = async () => {
  try {
    const params = { limit: 500 };
    const res = await snipeApi.get('/users', { params });
    return res.data?.data || [];
  } catch (error) {
    console.error('[snipeItService] Error fetching users:', error.message);
    throw error;
  }
};

/** Get user by ID */
export const getUserById = async (userId) => {
  try {
    const res = await snipeApi.get(`/users/${userId}`);
    return res.data;
  } catch (error) {
    console.error(`[snipeItService] Error fetching user ${userId}:`, error.message);
    throw error;
  }
};

// ============================================================================
// ASSET ASSIGNMENTS
// ============================================================================

/** Assign an asset to a user */
export const assignAssetToUser = async (assetId, userId, data = {}) => {
  try {
    const payload = {
      assigned_to: userId,
      ...data
    };
    
    const res = await snipeApi.put(`/hardware/${assetId}`, payload);
    return res.data;
  } catch (error) {
    console.error(`[snipeItService] Error assigning asset ${assetId}:`, error.message);
    throw error;
  }
};

/** Unassign an asset (remove from user) */
export const unassignAsset = async (assetId) => {
  try {
    const payload = {
      assigned_to: null
    };
    
    const res = await snipeApi.put(`/hardware/${assetId}`, payload);
    return res.data;
  } catch (error) {
    console.error(`[snipeItService] Error unassigning asset ${assetId}:`, error.message);
    throw error;
  }
};

/** Get assets assigned to a user */
export const getUserAssets = async (userId) => {
  try {
    const params = {
      assigned_to: userId,
      limit: 500
    };
    
    const res = await snipeApi.get('/hardware', { params });
    return res.data?.data || [];
  } catch (error) {
    console.error(`[snipeItService] Error fetching assets for user ${userId}:`, error.message);
    throw error;
  }
};

// ============================================================================
// STATUS LABELS
// ============================================================================

/** Get all status labels */
export const getStatusLabels = async () => {
  try {
    const params = { limit: 500 };
    const res = await snipeApi.get('/statuslabels', { params });
    return res.data?.data || [];
  } catch (error) {
    console.error('[snipeItService] Error fetching status labels:', error.message);
    throw error;
  }
};

/** Get a status label by ID */
export const getStatusLabelById = async (statusLabelId) => {
  try {
    const res = await snipeApi.get(`/statuslabels/${statusLabelId}`);
    return res.data;
  } catch (error) {
    console.error(`[snipeItService] Error fetching status label ${statusLabelId}:`, error.message);
    throw error;
  }
};

// ============================================================================
// ASSET MODELS
// ============================================================================

/** Get all asset models */
export const getAssetModels = async () => {
  try {
    const params = { limit: 500 };
    const res = await snipeApi.get('/models', { params });
    return res.data?.data || [];
  } catch (error) {
    console.error('[snipeItService] Error fetching asset models:', error.message);
    throw error;
  }
};

/** Get an asset model by ID */
export const getAssetModelById = async (modelId) => {
  try {
    const res = await snipeApi.get(`/models/${modelId}`);
    return res.data;
  } catch (error) {
    console.error(`[snipeItService] Error fetching model ${modelId}:`, error.message);
    throw error;
  }
};

// ============================================================================
// DEPARTMENTS
// ============================================================================

/** Get all departments */
export const getDepartments = async () => {
  try {
    const params = { limit: 500 };
    const res = await snipeApi.get('/departments', { params });
    return res.data?.data || [];
  } catch (error) {
    console.error('[snipeItService] Error fetching departments:', error.message);
    throw error;
  }
};

/** Get a department by ID */
export const getDepartmentById = async (departmentId) => {
  try {
    const res = await snipeApi.get(`/departments/${departmentId}`);
    return res.data;
  } catch (error) {
    console.error(`[snipeItService] Error fetching department ${departmentId}:`, error.message);
    throw error;
  }
};
