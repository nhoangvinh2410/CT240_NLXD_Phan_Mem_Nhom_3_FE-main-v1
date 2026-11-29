import axios from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Tự động gắn Token vào Header khi gọi REST API
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const isLoginRequest = /\/auth\/login(?:[/?#]|$)/.test(requestUrl);

    if (error.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.setItem(
        'auth_warning',
        error.response.data?.message || 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
      );
      window.location.replace('/login');
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
