import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://localhost:7248/api';

const axiosClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });

    failedQueue = [];
};

axiosClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('wms_token');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
    (response) => {
        if (response.data && response.data.data !== undefined) {
            return response.data;
        }

        return response.data;
    },
    async (error) => {
        const originalRequest = error.config;

        if (error.response && error.response.status === 401 && originalRequest && !originalRequest._retry) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then((token) => {
                        originalRequest.headers.Authorization = `Bearer ${token}`;
                        return axiosClient(originalRequest);
                    })
                    .catch((err) => Promise.reject(err));
            }

            originalRequest._retry = true;
            isRefreshing = true;

            const refreshToken = localStorage.getItem('wms_refreshToken');
            const token = localStorage.getItem('wms_token');

            if (!refreshToken || !token) {
                localStorage.removeItem('wms_token');
                localStorage.removeItem('wms_refreshToken');
                localStorage.removeItem('wms_user');
                window.location.href = '/';
                return Promise.reject(error);
            }

            try {
                const resp = await axios.post(`${axiosClient.defaults.baseURL}/auth/refresh`, {
                    refreshToken,
                });

                const newTokens = resp.data?.data || resp.data;
                localStorage.setItem('wms_token', newTokens.accessToken);
                localStorage.setItem('wms_refreshToken', newTokens.refreshToken);

                axiosClient.defaults.headers.common.Authorization = `Bearer ${newTokens.accessToken}`;
                originalRequest.headers.Authorization = `Bearer ${newTokens.accessToken}`;

                processQueue(null, newTokens.accessToken);

                return axiosClient(originalRequest);
            } catch (err) {
                processQueue(err, null);
                localStorage.removeItem('wms_token');
                localStorage.removeItem('wms_refreshToken');
                localStorage.removeItem('wms_user');
                window.location.href = '/';
                return Promise.reject(err);
            } finally {
                isRefreshing = false;
            }
        }

        let errorMsg = 'Loi ket noi may chu';

        if (error.response?.data) {
            const data = error.response.data;

            if (data.error?.message) {
                errorMsg = data.error.message;
            } else if (data.message) {
                errorMsg = data.message;
            } else if (data.errors) {
                const firstKey = Object.keys(data.errors)[0];
                errorMsg = data.errors[firstKey][0];
            } else if (data.title) {
                errorMsg = data.title;
            }
        }

        return Promise.reject({
            message: errorMsg,
            status: error.response?.status,
            raw: error.response?.data,
        });
    }
);

export default axiosClient;