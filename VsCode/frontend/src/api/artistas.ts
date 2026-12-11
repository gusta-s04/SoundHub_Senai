import type { Artista, DadosArtista } from "../types/artista";
import { api } from "./api";

export async function listarArtistas(): Promise<Artista[]> {
    const resposta = await api.get<Artista[]>("Artista");
    return resposta.data;
}

export async function cadastrarArtista(dados: DadosArtista): Promise<Artista> {
    const resposta = await api.post<Artista>("Artista", dados);
    return resposta.data;
}

export async function editarArtista(id: number, dados: DadosArtista): Promise<void> {
    await api.put(`Artista/${id}`, { idArtista: id, ...dados });
}

export async function excluirArtista(id: number): Promise<void> {
    await api.delete(`Artista/${id}`);
}
