
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";

import {
    cadastrarPlaylist,
    editarPlaylist,
    excluirPlaylist,
    listarMusicasDaPlaylist,
    listarPlaylists,
    removerDaPlaylist
} from "../../api/playlists";

import { carregarCatalogo } from "../../services/catalogoService";
import { formatarDuracao, mensagemDeErro } from "../../services/formatadores";
import { obterUsuario } from "../../services/sessaoService";

import type { MusicaCompleta } from "../../types/musica";
import type { Playlist } from "../../types/playlist";

import "./Playlists.css";

function Playlists() {
    const usuario = obterUsuario();

    const [playlists, setPlaylists] = useState<Playlist[]>([]);
    const [catalogo, setCatalogo] = useState<MusicaCompleta[]>([]);
    const [selecionada, setSelecionada] = useState<Playlist | null>(null);
    const [musicasDaLista, setMusicasDaLista] = useState<MusicaCompleta[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    // Modal de criação
    const [modalAberto, setModalAberto] = useState(false);

    // Playlist em edição
    const [playlistEditando, setPlaylistEditando] = useState<Playlist | null>(null);

    // Formulário compartilhado entre criar e editar
    const [nome, setNome] = useState("");
    const [descricao, setDescricao] = useState("");
    const [privada, setPrivada] = useState(true);
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        async function carregar() {
            try {
                const [todas, musicas] = await Promise.all([
                    listarPlaylists(),
                    carregarCatalogo()
                ]);

                setPlaylists(
                    todas.filter((p) => p.idUsuario === usuario?.idUsuario)
                );

                setCatalogo(musicas);
            } catch (erro) {
                console.error("Erro ao carregar playlists:", erro);
                setErro("Não foi possível carregar suas playlists.");
            } finally {
                setCarregando(false);
            }
        }

        carregar();
    }, [usuario?.idUsuario]);

    async function abrirPlaylist(playlist: Playlist) {
        setSelecionada(playlist);
        setMusicasDaLista([]);
        setErro("");

        try {
            const itens = await listarMusicasDaPlaylist(playlist.idPlaylist);
            const ids = new Set(itens.map((i) => i.idMusica));

            setMusicasDaLista(
                catalogo.filter((m) => ids.has(m.idMusica))
            );
        } catch (erro) {
            console.error("Erro ao abrir playlist:", erro);
            setErro("Não foi possível abrir a playlist.");
        }
    }

    async function remover(idMusica: number) {
        if (!selecionada) return;

        try {
            await removerDaPlaylist(
                selecionada.idPlaylist,
                idMusica
            );

            setMusicasDaLista((atuais) =>
                atuais.filter((m) => m.idMusica !== idMusica)
            );
        } catch (erro) {
            setErro(
                mensagemDeErro(erro, "Não foi possível remover a música.")
            );
        }
    }

    // Criar playlist
    async function criar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        if (!usuario) {
            setErro("Você precisa estar autenticado para criar uma playlist.");
            return;
        }

        setSalvando(true);
        setErro("");

        try {
            const nova = await cadastrarPlaylist({
                nome: nome.trim(),
                descricao: descricao.trim() || null,
                privada
            });

            setPlaylists((atuais) => [...atuais, nova]);

            setModalAberto(false);
            limparFormulario();
        } catch (erro) {
            setErro(
                mensagemDeErro(erro, "Não foi possível criar a playlist.")
            );
        } finally {
            setSalvando(false);
        }
    }

    // Abrir modal de edição
    function abrirEdicao(playlist: Playlist) {
        setPlaylistEditando(playlist);

        setNome(playlist.nome);
        setDescricao(playlist.descricao ?? "");
        setPrivada(playlist.privada);

        setModalAberto(false);
        setErro("");
    }

    // Salvar edição
    async function salvarEdicao(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        if (!playlistEditando) return;

        setSalvando(true);
        setErro("");

        try {
            const dados = {
                nome: nome.trim(),
                descricao: descricao.trim() || null,
                privada
            };

            await editarPlaylist(
                playlistEditando.idPlaylist,
                dados
            );

            const atualizada: Playlist = {
                ...playlistEditando,
                ...dados
            };

            setPlaylists((atuais) =>
                atuais.map((p) =>
                    p.idPlaylist === atualizada.idPlaylist
                        ? atualizada
                        : p
                )
            );

            if (
                selecionada?.idPlaylist === atualizada.idPlaylist
            ) {
                setSelecionada(atualizada);
            }

            setPlaylistEditando(null);
            limparFormulario();
        } catch (erro) {
            setErro(
                mensagemDeErro(erro, "Não foi possível editar a playlist.")
            );
        } finally {
            setSalvando(false);
        }
    }

    // Excluir playlist
    async function apagarPlaylist(playlist: Playlist) {
        const confirmar = window.confirm(
            `Tem certeza que deseja excluir a playlist "${playlist.nome}"?`
        );

        if (!confirmar) return;

        setErro("");

        try {
            await excluirPlaylist(playlist.idPlaylist);

            setPlaylists((atuais) =>
                atuais.filter(
                    (p) => p.idPlaylist !== playlist.idPlaylist
                )
            );

            if (
                selecionada?.idPlaylist === playlist.idPlaylist
            ) {
                setSelecionada(null);
                setMusicasDaLista([]);
            }
        } catch (erro) {
            setErro(
                mensagemDeErro(erro, "Não foi possível excluir a playlist.")
            );
        }
    }

    function limparFormulario() {
        setNome("");
        setDescricao("");
        setPrivada(true);
    }

    function fecharModais() {
        setModalAberto(false);
        setPlaylistEditando(null);
        limparFormulario();
    }

    return (
        <>
            <div className="titulo-pagina cabecalho-pagina">
                <div>
                    <h1>Playlists</h1>
                    <p>Organize suas músicas do seu jeito.</p>
                </div>

                <button
                    type="button"
                    className="botao"
                    onClick={() => {
                        limparFormulario();
                        setPlaylistEditando(null);
                        setModalAberto(true);
                    }}
                >
                    <i className="fa-solid fa-plus"></i>
                    Nova playlist
                </button>
            </div>

            {erro && (
                <p className="alerta erro">{erro}</p>
            )}

            {carregando && (
                <p className="vazio">Carregando playlists...</p>
            )}

            {!carregando && playlists.length === 0 && (
                <p className="vazio">
                    Você ainda não criou nenhuma playlist.
                </p>
            )}

            {/* Lista de playlists */}
            <div className="grade-playlists">
                {playlists.map((playlist) => (
                    <div
                        key={playlist.idPlaylist}
                        className={`card-playlist-wrapper ${
                            selecionada?.idPlaylist === playlist.idPlaylist
                                ? "ativo"
                                : ""
                        }`}
                    >
                        <button
                            type="button"
                            className={`card-playlist ${
                                selecionada?.idPlaylist === playlist.idPlaylist
                                    ? "ativo"
                                    : ""
                            }`}
                            onClick={() => abrirPlaylist(playlist)}
                        >
                            <i className="fa-solid fa-list-ul"></i>

                            <h3>{playlist.nome}</h3>

                            <p>
                                {playlist.descricao ?? "Sem descrição"}
                            </p>

                            <small>
                                {playlist.privada
                                    ? "🔒 Privada"
                                    : "Pública"}
                            </small>
                        </button>

                        <div className="acoes-playlist">
                            <button
                                type="button"
                                className="botao-tabela"
                                title="Editar playlist"
                                onClick={() => abrirEdicao(playlist)}
                            >
                                <i className="fa-solid fa-pen"></i>
                                Editar
                            </button>

                            <button
                                type="button"
                                className="botao-tabela perigo"
                                title="Excluir playlist"
                                onClick={() => apagarPlaylist(playlist)}
                            >
                                <i className="fa-solid fa-trash"></i>
                                Excluir
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Músicas da playlist selecionada */}
            {selecionada && (
                <div className="cartao" style={{ marginTop: 26 }}>
                    <h2>{selecionada.nome}</h2>

                    {musicasDaLista.length === 0 ? (
                        <p className="vazio">
                            Esta playlist está vazia. Abra uma música
                            e use o botão “Adicionar”.
                        </p>
                    ) : (
                        <table className="tabela">
                            <tbody>
                                {musicasDaLista.map((musica) => (
                                    <tr key={musica.idMusica}>
                                        <td>
                                            <Link
                                                to={`/musica/${musica.idMusica}`}
                                                style={{
                                                    color: "var(--texto)"
                                                }}
                                            >
                                                {musica.nome}
                                            </Link>
                                        </td>

                                        <td className="suave">
                                            {musica.artista}
                                        </td>

                                        <td className="suave">
                                            {formatarDuracao(musica.duracao)}
                                        </td>

                                        <td>
                                            <button
                                                type="button"
                                                className="botao-tabela perigo"
                                                title="Remover da playlist"
                                                onClick={() =>
                                                    remover(musica.idMusica)
                                                }
                                            >
                                                <i className="fa-solid fa-xmark"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

            {/* Modal criar playlist */}
            {modalAberto && (
                <div
                    className="fundo-modal"
                    onClick={fecharModais}
                >
                    <form
                        className="modal"
                        onClick={(evento) => evento.stopPropagation()}
                        onSubmit={criar}
                    >
                        <h2>Nova playlist</h2>

                        <div
                            className="campo-form"
                            style={{ marginBottom: 14 }}
                        >
                            <label htmlFor="nome-playlist">
                                Nome
                            </label>

                            <input
                                id="nome-playlist"
                                required
                                maxLength={100}
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                                placeholder="Ex.: Treino"
                            />
                        </div>

                        <div
                            className="campo-form"
                            style={{ marginBottom: 14 }}
                        >
                            <label htmlFor="desc-playlist">
                                Descrição (opcional)
                            </label>

                            <textarea
                                id="desc-playlist"
                                value={descricao}
                                onChange={(e) => setDescricao(e.target.value)}
                            />
                        </div>

                        <label className="opcao-privada">
                            <input
                                type="checkbox"
                                checked={privada}
                                onChange={(e) => setPrivada(e.target.checked)}
                            />
                            Playlist privada
                        </label>

                        <div className="acoes-form">
                            <button
                                type="button"
                                className="botao-contorno"
                                onClick={fecharModais}
                            >
                                Cancelar
                            </button>

                            <button
                                type="submit"
                                className="botao"
                                disabled={salvando}
                            >
                                {salvando ? "Criando..." : "Criar"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Modal editar playlist */}
            {playlistEditando && (
                <div
                    className="fundo-modal"
                    onClick={fecharModais}
                >
                    <form
                        className="modal"
                        onClick={(evento) => evento.stopPropagation()}
                        onSubmit={salvarEdicao}
                    >
                        <h2>Editar playlist</h2>

                        <div
                            className="campo-form"
                            style={{ marginBottom: 14 }}
                        >
                            <label htmlFor="editar-nome-playlist">
                                Nome
                            </label>

                            <input
                                id="editar-nome-playlist"
                                required
                                maxLength={100}
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                            />
                        </div>

                        <div
                            className="campo-form"
                            style={{ marginBottom: 14 }}
                        >
                            <label htmlFor="editar-desc-playlist">
                                Descrição (opcional)
                            </label>

                            <textarea
                                id="editar-desc-playlist"
                                value={descricao}
                                onChange={(e) => setDescricao(e.target.value)}
                            />
                        </div>

                        <label className="opcao-privada">
                            <input
                                type="checkbox"
                                checked={privada}
                                onChange={(e) => setPrivada(e.target.checked)}
                            />
                            Playlist privada
                        </label>

                        <div className="acoes-form">
                            <button
                                type="button"
                                className="botao-contorno"
                                onClick={fecharModais}
                            >
                                Cancelar
                            </button>

                            <button
                                type="submit"
                                className="botao"
                                disabled={salvando}
                            >
                                {salvando
                                    ? "Salvando..."
                                    : "Salvar alterações"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}

export default Playlists;
