import type { Musica } from "./musica";

export interface Playlist {
    idPlaylist: number;
    idUsuario: number;
    nome: string;
    descricao: string | null;
    privada: boolean;
    dataCriacao: string;
}

export interface PlaylistMusica {
    idPlaylist: number;
    idMusica: number;
    dataAdicao: string;
    musica?: Musica | null;
}

export interface Favorito {
    idUsuario: number;
    idMusica: number;
    dataFavorito: string;
    musica?: Musica | null;
}
