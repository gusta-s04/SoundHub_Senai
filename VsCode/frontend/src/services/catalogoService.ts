import { listarArtistas } from "../api/artistas";
import { listarGenerosDaMusica } from "../api/generos";
import { listarMusicas } from "../api/musicas";
import type { Artista } from "../types/artista";
import type { Musica, MusicaCompleta } from "../types/musica";

// A API retorna as músicas "puras" (sem nome do artista nem gêneros).
// Aqui combinamos as informações para que as telas fiquem simples.
export async function carregarCatalogo(): Promise<MusicaCompleta[]> {
    const [musicas, artistas] = await Promise.all([listarMusicas(), listarArtistas()]);

    const generos = await Promise.all(
        musicas.map((musica) => listarGenerosDaMusica(musica.idMusica).catch(() => []))
    );

    return musicas.map((musica, indice) => completarMusica(musica, artistas, generos[indice]));
}

export function completarMusica(
    musica: Musica,
    artistas: Artista[],
    generos: MusicaCompleta["generos"]
): MusicaCompleta {
    const artista = artistas.find((a) => a.idArtista === musica.idArtista);

    return { ...musica, artista: artista?.nome ?? "Artista desconhecido", generos };
}
