import axios from 'axios';

// Em produção o frontend e a API ficam no mesmo domínio (Vercel Services),
// então "/api" é relativo. Em desenvolvimento aponta para a API local.
const baseURL =
    import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8080/api' : '/api');

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("@MaricelmaApp:token");
    if(token){
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export default api;
