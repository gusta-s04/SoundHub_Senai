import type { DadosMusica, Musica } from "../types/musica";
import { api } from "./api";

export async function listarMusicas(): Promise<Musica[]> {
    const resposta = await api.get<Musica[]>("Musica");
    return resposta.data;
}

export async function buscarMusica(id: number): Promise<Musica> {
    const resposta = await api.get<Musica>(`Musica/${id}`);
    return resposta.data;
}

export async function cadastrarMusica(dados: DadosMusica): Promise<Musica> {
    const resposta = await api.post<Musica>("Musica", dados);
    return resposta.data;
}

export async function editarMusica(id: number, dados: DadosMusica): Promise<void> {
    // a API exige o idMusica também no corpo da requisição
    await api.put(`Musica/${id}`, { idMusica: id, ...dados });
}

export async function excluirMusica(id: number): Promise<void> {
    await api.delete(`Musica/${id}`);
}
