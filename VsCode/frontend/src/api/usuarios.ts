import type { Usuario } from "../types/usuario";
import { api } from "./api";

export interface DadosUsuario {
    nome: string;
    email: string;
    senha: string;
}

export async function listarUsuarios(): Promise<Usuario[]> {
    const resposta = await api.get<Usuario[]>("Usuario");
    return resposta.data;
}

export async function cadastrarUsuario(dados: DadosUsuario): Promise<Usuario> {
    const resposta = await api.post<Usuario>("Usuario", dados);
    return resposta.data;
}

export async function editarUsuario(id: number, dados: DadosUsuario): Promise<void> {
    await api.put(`Usuario/${id}`, dados);
}

// A API faz exclusão lógica (o usuário fica inativo)
export async function excluirUsuario(id: number): Promise<void> {
    await api.delete(`Usuario/${id}`);
}
