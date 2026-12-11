export interface Artista {
    idArtista: number;
    nome: string;
    descricao: string | null;
}

export type DadosArtista = Omit<Artista, "idArtista">;
