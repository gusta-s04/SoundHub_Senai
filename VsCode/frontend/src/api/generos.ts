import type { Genero } from "../types/genero";
import { api } from "./api";

interface MusicaGeneroApi {
    idMusica: number;
    idGenero: number;
    genero?: Genero | null;
}

export async function listarGeneros(): Promise<Genero[]> {
    const resposta = await api.get<Genero[]>("Genero");
    return resposta.data;
}

// Gêneros de uma música específica
export async function listarGenerosDaMusica(idMusica: number): Promise<Genero[]> {
    const resposta = await api.get<MusicaGeneroApi[]>(`MusicaGenero/${idMusica}`);

    return resposta.data.map((item) => item.genero ?? { idGenero: item.idGenero, nome: "" });
}

export async function adicionarGeneroNaMusica(idMusica: number, idGenero: number): Promise<void> {
    await api.post("MusicaGenero", { idMusica, idGenero });
}

export async function removerGeneroDaMusica(idMusica: number, idGenero: number): Promise<void> {
    await api.delete(`MusicaGenero/${idMusica}/${idGenero}`);
}
