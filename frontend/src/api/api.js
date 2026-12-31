import axios from 'axios';
const api = axios.create({baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/$/,'')});
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token && !['/auth/login','/auth/signup'].includes(config.url)) config.headers.Authorization = 'Bearer '+token;
  return config;
});
api.interceptors.response.use(res=>res,err=>{
  if(err.response?.status===401 && !['/auth/login','/auth/signup'].includes(err.config?.url)){
    localStorage.removeItem('token');
    window.dispatchEvent(new Event('campus-session-expired'));
  }
  return Promise.reject(err);
});
export default api;
export const errorMessage = (err,fallback='Something went wrong') => err.response?.data?.error || fallback;
