import type { Genero } from "./genero";

// Formato retornado por GET /api/Musica
export interface Musica {
    idMusica: number;
    idArtista: number;
    idAlbum: number | null;
    nome: string;
    descricao: string | null;
    duracao: number; // em segundos
    urlAudio: string | null;
    capaUrl: string | null;
    dataLancamento: string | null;
}

export type DadosMusica = Omit<Musica, "idMusica">;

// Música já combinada com o nome do artista e seus gêneros
export interface MusicaCompleta extends Musica {
    artista: string;
    generos: Genero[];
}
