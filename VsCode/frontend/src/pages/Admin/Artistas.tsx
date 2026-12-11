import { useEffect, useState } from "react";
import Paginacao from "../../components/Paginacao";
import { cadastrarArtista, editarArtista, excluirArtista, listarArtistas } from "../../api/artistas";
import { mensagemDeErro } from "../../services/formatadores";
import type { Artista } from "../../types/artista";
import "./Admin.css";

const TAMANHO_PAGINA = 6;

function ArtistasAdmin() {

    const [artistas, setArtistas] = useState<Artista[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    const [idEdicao, setIdEdicao] = useState<number | null>(null);
    const [nome, setNome] = useState("");
    const [descricao, setDescricao] = useState("");
    const [salvando, setSalvando] = useState(false);

    const [busca, setBusca] = useState("");
    const [pagina, setPagina] = useState(1);

    async function carregar() {
        try {
            setArtistas(await listarArtistas());
        } catch (erro) {
            console.error("Erro ao listar artistas: ", erro);
            setErro("Não foi possível carregar os artistas.");
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        async function inicial() {
            await carregar();
        }

        inicial();
    }, []);

    function limpar() {
        setIdEdicao(null);
        setNome("");
        setDescricao("");
    }

    function iniciarEdicao(artista: Artista) {
        setIdEdicao(artista.idArtista);
        setNome(artista.nome);
        setDescricao(artista.descricao ?? "");
        setErro("");
        setSucesso("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function salvar(evento: React.SubmitEvent<HTMLFormElement>) {
        evento.preventDefault();

        setErro("");
        setSucesso("");
        setSalvando(true);

        try {
            const dados = { nome: nome.trim(), descricao: descricao.trim() || null };

            if (idEdicao === null) await cadastrarArtista(dados);
            else await editarArtista(idEdicao, dados);

            setSucesso(idEdicao === null ? "Artista cadastrado!" : "Artista atualizado!");
            limpar();
            await carregar();
        } catch (erro) {
            console.error("Erro ao salvar artista: ", erro);
            setErro(mensagemDeErro(erro, "Não foi possível salvar o artista."));
        } finally {
            setSalvando(false);
        }
    }

    async function remover(artista: Artista) {
        if (!window.confirm(`Remover o artista "${artista.nome}"?`)) return;

        setErro("");
        setSucesso("");

        try {
            await excluirArtista(artista.idArtista);
            setSucesso("Artista removido.");
            await carregar();
        } catch (erro) {
            console.error("Erro ao remover artista: ", erro);
            setErro("Não foi possível remover. Verifique se o artista não possui músicas ou álbuns cadastrados.");
        }
    }

    const filtrados = artistas.filter((a) => a.nome.toLowerCase().includes(busca.toLowerCase()));
    const visiveis = filtrados.slice((pagina - 1) * TAMANHO_PAGINA, pagina * TAMANHO_PAGINA);

    return (
        <>
            <div className="titulo-pagina">
                <h1>Artistas</h1>
                <p>Cadastre, edite ou remova artistas do sistema.</p>
            </div>

            {erro && <p className="alerta erro">{erro}</p>}
            {sucesso && <p className="alerta sucesso">{sucesso}</p>}

            <form className="cartao" onSubmit={salvar}>
                <h2>{idEdicao === null ? "Cadastrar" : "Editar"} Artista</h2>

                <div className="grade-form">
                    <div className="campo-form">
                        <label htmlFor="nome">Nome</label>
                        <input id="nome" required maxLength={100} placeholder="Nome do artista ou banda"
                            value={nome} onChange={(e) => setNome(e.target.value)} />
                    </div>

                    <div className="campo-form">
                        <label htmlFor="descricao">Descrição (opcional)</label>
                        <textarea id="descricao" placeholder="Fale um pouco sobre o artista..."
                            value={descricao} onChange={(e) => setDescricao(e.target.value)} />
                    </div>
                </div>

                <div className="acoes-form">
                    <button type="button" className="botao-contorno" onClick={limpar}>
                        <i className="fa-solid fa-rotate"></i>
                        Limpar
                    </button>
                    <button type="submit" className="botao" disabled={salvando}>
                        <i className="fa-regular fa-floppy-disk"></i>
                        {salvando ? "Salvando..." : "Salvar Artista"}
                    </button>
                </div>
            </form>

            <div className="cartao">
                <h2>Artistas Cadastrados</h2>

                <div className="barra-filtros">
                    <div className="campo-pesquisa">
                        <i className="fa-solid fa-magnifying-glass"></i>
                        <input placeholder="Buscar artistas..." value={busca}
                            onChange={(e) => { setBusca(e.target.value); setPagina(1); }} />
                    </div>
                </div>

                {carregando && <p className="vazio">Carregando...</p>}
                {!carregando && filtrados.length === 0 && <p className="vazio">Nenhum artista encontrado.</p>}

                {visiveis.length > 0 &&
                    <div className="tabela-rolagem">
                        <table className="tabela">
                            <thead>
                                <tr><th>Nome</th><th>Descrição</th><th>Ações</th></tr>
                            </thead>
                            <tbody>
                                {visiveis.map((artista) => (
                                    <tr key={artista.idArtista}>
                                        <td>{artista.nome}</td>
                                        <td className="suave">{artista.descricao ?? "—"}</td>
                                        <td>
                                            <div className="acoes">
                                                <button type="button" className="botao-tabela" title="Editar" onClick={() => iniciarEdicao(artista)}>
                                                    <i className="fa-regular fa-pen-to-square"></i>
                                                </button>
                                                <button type="button" className="botao-tabela perigo" title="Remover" onClick={() => remover(artista)}>
                                                    <i className="fa-regular fa-trash-can"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                }

                <Paginacao total={filtrados.length} pagina={pagina} tamanho={TAMANHO_PAGINA} aoMudar={setPagina} rotulo="artistas" />
            </div>
        </>
    );
}

export default ArtistasAdmin;
