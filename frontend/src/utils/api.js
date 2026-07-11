import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const API = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true
});

export const setAuthToken = (token) => {
    if (token) {
        localStorage.setItem('cleancity_token', token);
    } else {
        localStorage.removeItem('cleancity_token');
    }
};

export const getAuthToken = () => localStorage.getItem('cleancity_token');

// Axios interceptor to add the auth token automatically
API.interceptors.request.use((config) => {
    const token = getAuthToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => Promise.reject(error));

export const login = async (email, password) => {
    try {
        console.log('Sending login request to:', API.defaults.baseURL + '/auth/login');
        const res = await API.post('/auth/login', { email, password });
        console.log('Login response:', res.data);
        return res.data;
    } catch (error) {
        console.error('Login error:', error);
        throw new Error(error.response?.data?.message || 'Login failed - ' + error.message);
    }
};

export const signup = async (name, email, password) => {
    try {
        console.log('Sending signup request to:', API.defaults.baseURL + '/auth/signup');
        const res = await API.post('/auth/signup', { name, email, password });
        console.log('Signup response:', res.data);
        return res.data;
    } catch (error) {
        console.error('Signup error:', error);
        throw new Error(error.response?.data?.message || 'Signup failed - ' + error.message);
    }
};

export const analyzeImage = async (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);

    try {
        const res = await API.post('/analyze-image', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return res.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || 'Image analysis failed');
    }
};

export const createReport = async (reportData) => {
    try {
        const res = await API.post('/reports', reportData);
        return res.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || 'Failed to create report');
    }
};

export const getAllReports = async () => {
    try {
        const res = await API.get('/reports');
        return res.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || 'Failed to fetch reports');
    }
};

export const upvoteReport = async (id) => {
    try {
        const res = await API.patch(`/reports/${id}/upvote`);
        return res.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || 'Failed to upvote report');
    }
};

export default API;
