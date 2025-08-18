import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Cache-Control': 'no-store',
    'Pragma': 'no-cache',
    'Expires': '0',
  },
});

axiosInstance.interceptors.request.use((config) => {
  if (config.method?.toLowerCase() === 'get') {
    config.params = {
      ...(config.params || {}),
      nocache: Date.now(),
    };
  }
  return config;
}, (error) => Promise.reject(error));

export default axiosInstance;
