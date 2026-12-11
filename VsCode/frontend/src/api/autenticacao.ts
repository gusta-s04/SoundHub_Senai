import type { RespostaLogin, TokenApi } from "../types/auth";
import type { Usuario } from "../types/usuario";
import { api } from "./api";

export async function fazerLogin(email: string, senha: string): Promise<RespostaLogin> {
    const { data } = await api.post<TokenApi>("Login", { email, senha });

    // adapta o TokenDTO da API para o formato usado pelo front-end
    return {
        token: data.token,
        expiracaoUtc: data.expiracao,
        usuario: {
            idUsuario: data.idUsuario,
            nome: data.nome,
            email: data.email,
            tipoUsuario: data.tipoUsuario as Usuario["tipoUsuario"],
            ativo: true
        }
    };
}
