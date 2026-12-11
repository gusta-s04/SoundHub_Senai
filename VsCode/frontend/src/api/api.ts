import axios from "axios";
import { encerrarSessao, obterToken } from "../services/sessaoService";

// Endereço da WebAPI (pode ser alterado no arquivo .env -> VITE_API_URL)
export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? "https://localhost:53891/api/"
});

// Antes de cada requisição, adiciona o token JWT no cabeçalho
api.interceptors.request.use((config) => {
    const token = obterToken();

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Se a API recusar o token (expirado/inválido), encerra a sessão e volta ao login
api.interceptors.response.use(
    (resposta) => resposta,
    (erro) => {
        const ehLogin = erro.config?.url === "Login";

        if (erro.response?.status === 401 && !ehLogin) {
            encerrarSessao();
            window.location.href = "/";
        }

        return Promise.reject(erro);
    }
);
