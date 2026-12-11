
import type { Playlist, PlaylistMusica } from "../types/playlist";
import { api } from "./api";

export interface DadosPlaylist {
    nome: string;
    descricao: string | null;
    privada: boolean;
}

export async function listarPlaylists(): Promise<Playlist[]> {
    const resposta = await api.get<Playlist[]>("Playlist");
    return resposta.data;
}

export async function cadastrarPlaylist(
    dados: DadosPlaylist
): Promise<Playlist> {
    const resposta = await api.post<Playlist>("Playlist", dados);
    return resposta.data;
}

export async function editarPlaylist(
    id: number,
    dados: DadosPlaylist
): Promise<void> {
    await api.put(`Playlist/${id}`, dados);
}

export async function excluirPlaylist(id: number): Promise<void> {
    await api.delete(`Playlist/${id}`);
}

export async function listarMusicasDaPlaylist(
    idPlaylist: number
): Promise<PlaylistMusica[]> {
    const resposta = await api.get<PlaylistMusica[]>(`PlaylistMusica/${idPlaylist}`);
    return resposta.data;
}

export async function adicionarNaPlaylist(
    idPlaylist: number,
    idMusica: number
): Promise<void> {
    await api.post("PlaylistMusica", {
        idPlaylist,
        idMusica
    });
}

export async function removerDaPlaylist(
    idPlaylist: number,
    idMusica: number
): Promise<void> {
    await api.delete(`PlaylistMusica/${idPlaylist}/${idMusica}`);
}
