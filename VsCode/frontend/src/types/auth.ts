import type { Usuario } from "./usuario";

// Formato que a API devolve em POST /api/Login (TokenDTO)
export interface TokenApi {
    token: string;
    idUsuario: number;
    nome: string;
    email: string;
    tipoUsuario: string;
    expiracao: string;
}

// Formato usado internamente pelo front-end para guardar a sessão
export interface RespostaLogin {
    token: string;
    expiracaoUtc: string;
    usuario: Usuario;
}
