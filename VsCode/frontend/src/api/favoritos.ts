import type { Favorito } from "../types/playlist";
import { api } from "./api";

export async function listarFavoritos(): Promise<Favorito[]> {
    const resposta = await api.get<Favorito[]>("Favoritos");
    return resposta.data;
}

export async function adicionarFavorito(idMusica: number): Promise<void> {
    await api.post(`Favoritos/${idMusica}`);
}

export async function removerFavorito(idMusica: number): Promise<void> {
    await api.delete(`Favoritos/${idMusica}`);
}
