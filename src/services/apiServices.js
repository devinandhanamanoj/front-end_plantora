import axiosInstance from '../api/axiosInstance';

// Default fallback image in case a Base64 string is too large for JSON Server
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=800';

/**
 * Helper to prevent JSON Server 500 errors caused by 
 * massive Base64 image strings exceeding the payload limit.
 */
const sanitizePayload = (data) => {
  const sanitized = { ...data };
  // If it's a Base64 string and it's larger than ~3MB, use fallback
  if (sanitized.image && sanitized.image.startsWith('data:image') && sanitized.image.length > 3000000) {
    console.warn("Image too large for JSON Server. Falling back to default image to prevent 500 error.");
    sanitized.image = FALLBACK_IMAGE;
  }
  return sanitized;
};

// --- PLANT SERVICES ---
export const plantService = {
  getAll: async () => {
    const res = await axiosInstance.get('/plants');
    return res.data;
  },

  getById: async (id) => {
    const res = await axiosInstance.get(`/plants/${id}`);
    return res.data;
  },

  create: async (plantData) => {
    const safeData = sanitizePayload(plantData);
    const res = await axiosInstance.post('/plants', safeData);
    return res.data;
  },

  update: async (id, plantData) => {
    const safeData = sanitizePayload(plantData);
    const res = await axiosInstance.patch(`/plants/${id}`, safeData);
    return res.data;
  },

  delete: async (id) => {
    // Force the ID to be a string to prevent mismatches in the URL
    const res = await axiosInstance.delete(`/plants/${id}`);
    return res.data;
  }
};