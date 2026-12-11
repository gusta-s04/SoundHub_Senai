import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import CardMusica from "../../components/CardMusica";
import Onda from "../../components/Onda";
import { adicionarFavorito, listarFavoritos, removerFavorito } from "../../api/favoritos";
import { adicionarNaPlaylist, listarPlaylists } from "../../api/playlists";
import { carregarCatalogo } from "../../services/catalogoService";
import { formatarData, formatarDuracao, obterAno } from "../../services/formatadores";
import { obterUsuario } from "../../services/sessaoService";
import type { MusicaCompleta } from "../../types/musica";
import type { Playlist } from "../../types/playlist";
import "./Detalhes.css";

function Detalhes() {

    // useParams: lê o :id da rota /musica/:id
    const { id } = useParams();
    const idMusica = Number(id);
    const usuario = obterUsuario();

    const [musica, setMusica] = useState<MusicaCompleta | null>(null);
    const [outras, setOutras] = useState<MusicaCompleta[]>([]);
    const [playlists, setPlaylists] = useState<Playlist[]>([]);
    const [favorita, setFavorita] = useState(false);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [aviso, setAviso] = useState("");
    const [menuPlaylists, setMenuPlaylists] = useState(false);

    // player de áudio
    const audio = useRef<HTMLAudioElement>(null);
    const [tocando, setTocando] = useState(false);
    const [tempo, setTempo] = useState(0);
    const [duracaoAudio, setDuracaoAudio] = useState(0);

    useEffect(() => {
        async function carregar() {
            try {
                const [catalogo, favoritos, todasPlaylists] = await Promise.all([
                    carregarCatalogo(), listarFavoritos(), listarPlaylists()
                ]);

                setMusica(catalogo.find((m) => m.idMusica === idMusica) ?? null);
                setOutras(catalogo.filter((m) => m.idMusica !== idMusica).slice(0, 6));
                setFavorita(favoritos.some((f) => f.idMusica === idMusica));
                setPlaylists(todasPlaylists.filter((p) => p.idUsuario === usuario?.idUsuario));
            } catch (erro) {
                console.error("Erro ao carregar música: ", erro);
                setErro("Não foi possível carregar a música.");
            } finally {
                setCarregando(false);
            }
        }

        carregar();
    }, [idMusica, usuario?.idUsuario]);

    async function alternarFavorito() {
        try {
            if (favorita) await removerFavorito(idMusica);
            else await adicionarFavorito(idMusica);

            setFavorita(!favorita);
        } catch (erro) {
            console.error("Erro ao alterar favorito: ", erro);
            setErro("Não foi possível alterar o favorito.");
        }
    }

    async function adicionarAPlaylist(playlist: Playlist) {
        setMenuPlaylists(false);
        setErro("");

        try {
            await adicionarNaPlaylist(playlist.idPlaylist, idMusica);
            setAviso(`Música adicionada à playlist “${playlist.nome}”.`);
        } catch (erro) {
            console.error("Erro ao adicionar na playlist: ", erro);
            setErro("Não foi possível adicionar (a música pode já estar nessa playlist).");
        }
    }

    function alternarReproducao() {
    const elemento = audio.current;

    if (!elemento) return;

    if (elemento.paused) {
        setErro("");

        elemento.play().catch((erro) => {
            console.error("Erro ao reproduzir áudio:", erro);
            setTocando(false);
            setErro("Não foi possível reproduzir este áudio.");
        });
    } else {
        elemento.pause();
    }
}

    function buscarPosicao(fracao: number) {
        const elemento = audio.current;
        if (!elemento || !duracaoTotal) return;

        elemento.currentTime = Math.min(Math.max(fracao, 0), 1) * duracaoTotal;
    }

    if (carregando) return <p className="vazio">Carregando...</p>;

    if (!musica) {
        return (
            <div className="vazio">
                <p>{erro || "Música não encontrada."}</p>
                <Link to="/explorar">Voltar para Explorar</Link>
            </div>
        );
    }

    const duracaoTotal = musica.duracao || duracaoAudio;
    const progresso = duracaoTotal > 0 ? Math.min(tempo / duracaoTotal, 1) : 0;
    const generosTexto = musica.generos.map((g) => g.nome).join(", ");

    return (
        <>
            <Link to="/explorar" className="botao-redondo voltar" aria-label="Voltar">
                <i className="fa-solid fa-arrow-left"></i>
            </Link>

            {erro && <p className="alerta erro">{erro}</p>}
            {aviso && <p className="alerta sucesso">{aviso}</p>}

            <section className="detalhes-topo">
                <div className="detalhes-capa">
                    {musica.capaUrl
                        ? <img src={musica.capaUrl} alt={musica.nome} />
                        : <i className="fa-solid fa-music"></i>}
                </div>

                <div className="detalhes-info">
                    <h1>{musica.nome}</h1>
                    <h2>{musica.artista}</h2>
                    <p>{[obterAno(musica.dataLancamento), generosTexto].filter(Boolean).join(" • ")}</p>

                    <div className="detalhes-botoes">
                        <button type="button" className="botao" onClick={alternarReproducao} disabled={!musica.urlAudio}
                            title={musica.urlAudio ? "" : "Esta música ainda não tem áudio cadastrado"}>
                            <i className={`fa-solid ${tocando ? "fa-pause" : "fa-play"}`}></i>
                            {tocando ? "Pausar" : "Reproduzir"}
                        </button>

                        <div className="menu-adicionar">
                            <button type="button" className="botao-contorno claro" onClick={() => setMenuPlaylists(!menuPlaylists)}>
                                <i className="fa-solid fa-plus"></i>
                                Adicionar
                            </button>

                            {menuPlaylists &&
                                <div className="lista-playlists">
                                    {playlists.length === 0
                                        ? <Link to="/playlists">Criar uma playlist</Link>
                                        : playlists.map((playlist) => (
                                            <button key={playlist.idPlaylist} type="button" onClick={() => adicionarAPlaylist(playlist)}>
                                                {playlist.nome}
                                            </button>
                                        ))}
                                </div>
                            }
                        </div>

                        <button type="button" className={`botao-redondo ${favorita ? "ativo" : ""}`}
                            onClick={alternarFavorito} aria-label="Favoritar">
                            <i className={`${favorita ? "fa-solid" : "fa-regular"} fa-heart`}></i>
                        </button>
                    </div>
                </div>
            </section>

            {musica.urlAudio && (
    <audio
        ref={audio}
        preload="metadata"
        crossOrigin="anonymous"
        onPlay={() => {
            setTocando(true);
            setErro("");
        }}
        onPause={() => setTocando(false)}
        onEnded={() => setTocando(false)}
        onTimeUpdate={(evento) =>
            setTempo(evento.currentTarget.currentTime)
        }
        onLoadedMetadata={(evento) =>
            setDuracaoAudio(evento.currentTarget.duration)
        }
        onError={() => {
            setTocando(false);
            setErro(
                "O áudio não pôde ser carregado. Verifique se a URL é pública e permite reprodução externa."
            );
        }}
    >
        <source src={musica.urlAudio} type="audio/mpeg" />
        Seu navegador não suporta reprodução de áudio.
    </audio>
)}

            <section className="player">
                <Onda semente={musica.idMusica} barras={120} altura={80}
                    progresso={progresso} aoClicar={musica.urlAudio ? buscarPosicao : undefined} />

                <div className="barra-progresso">
                    <div className="preenchimento" style={{ width: `${progresso * 100}%` }}></div>
                </div>

                <div className="tempos">
                    <span>{formatarDuracao(tempo)}</span>
                    <span>{formatarDuracao(duracaoTotal)}</span>
                </div>
            </section>

            <section className="detalhes-sobre">
                <div>
                    <h3>Sobre a música</h3>
                    <p>{musica.descricao || "Esta música ainda não tem uma descrição."}</p>
                </div>

                <div className="detalhes-ficha">
                    <h3>Informações</h3>
                    <dl>
                        <dt><i className="fa-solid fa-music"></i> Gênero</dt>
                        <dd>{generosTexto || "—"}</dd>
                        <dt><i className="fa-regular fa-clock"></i> Duração</dt>
                        <dd>{formatarDuracao(musica.duracao)}</dd>
                        <dt><i className="fa-regular fa-calendar"></i> Publicado em</dt>
                        <dd>{formatarData(musica.dataLancamento)}</dd>
                    </dl>
                </div>
            </section>

            {outras.length > 0 &&
                <>
                    <div className="titulo-secao">
                        <h2>Também pode gostar</h2>
                        <Link to="/explorar">Ver mais →</Link>
                    </div>

                    <div className="grade-musicas">
                        {outras.map((outra) => <CardMusica key={outra.idMusica} musica={outra} />)}
                    </div>
                </>
            }
        </>
    );
}

export default Detalhes;
