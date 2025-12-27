import axios from 'axios';

const instance = axios.create({
    baseURL: 'http://localhost:5000/api',
});

// Add a request interceptor to include the token in headers
instance.interceptors.request.use(
    (config) => {
        const userInfo = localStorage.getItem('userInfo');
        if (userInfo) {
            const { token } = JSON.parse(userInfo);
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add a response interceptor to handle multiple 401 errors
instance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // If the error comes from the login page itself, don't clear info (wrong password)
            // But if it comes from protected routes, clear it.
            // Simple heuristic: if we have a token and get 401, it's likely expired/invalid.
            if (localStorage.getItem('userInfo')) {
                localStorage.removeItem('userInfo');
                window.location.href = '/'; // Force redirect to login
            }
        }
        return Promise.reject(error);
    }
);

export default instance;
