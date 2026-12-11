import { useEffect, useState } from "react";
import Paginacao from "../../components/Paginacao";
import { cadastrarUsuario, editarUsuario, excluirUsuario, listarUsuarios } from "../../api/usuarios";
import { mensagemDeErro } from "../../services/formatadores";
import { obterUsuario } from "../../services/sessaoService";
import type { Usuario } from "../../types/usuario";
import "./Admin.css";

const TAMANHO_PAGINA = 6;

function Usuarios() {

    const logado = obterUsuario();

    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    // formulário (idEdicao = null significa "cadastrando")
    const [idEdicao, setIdEdicao] = useState<number | null>(null);
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [salvando, setSalvando] = useState(false);

    // filtros e paginação
    const [busca, setBusca] = useState("");
    const [filtroTipo, setFiltroTipo] = useState("");
    const [pagina, setPagina] = useState(1);

    async function carregar() {
        try {
            setUsuarios(await listarUsuarios());
        } catch (erro) {
            console.error("Erro ao listar usuários: ", erro);
            setErro("Não foi possível carregar os usuários.");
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
        setEmail("");
        setSenha("");
    }

    function iniciarEdicao(usuario: Usuario) {
        setIdEdicao(usuario.idUsuario);
        setNome(usuario.nome);
        setEmail(usuario.email);
        setSenha("");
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
            const dados = { nome: nome.trim(), email: email.trim(), senha };

            if (idEdicao === null) await cadastrarUsuario(dados);
            else await editarUsuario(idEdicao, dados);

            setSucesso(idEdicao === null ? "Usuário cadastrado!" : "Usuário atualizado!");
            limpar();
            await carregar();
        } catch (erro) {
            console.error("Erro ao salvar usuário: ", erro);
            setErro(mensagemDeErro(erro, "Não foi possível salvar o usuário."));
        } finally {
            setSalvando(false);
        }
    }

    async function remover(usuario: Usuario) {
        if (usuario.idUsuario === logado?.idUsuario) {
            setErro("Você não pode excluir o próprio usuário.");
            return;
        }

        if (!window.confirm(`Remover o usuário "${usuario.nome}"?`)) return;

        setErro("");
        setSucesso("");

        try {
            await excluirUsuario(usuario.idUsuario);
            setSucesso("Usuário removido.");
            await carregar();
        } catch (erro) {
            console.error("Erro ao remover usuário: ", erro);
            setErro(mensagemDeErro(erro, "Não foi possível remover o usuário."));
        }
    }

    const filtrados = usuarios.filter((u) => {
        const texto = busca.toLowerCase();
        const combinaBusca = !texto || u.nome.toLowerCase().includes(texto) || u.email.toLowerCase().includes(texto);
        const combinaTipo = !filtroTipo || u.tipoUsuario === filtroTipo;

        return combinaBusca && combinaTipo;
    });

    const visiveis = filtrados.slice((pagina - 1) * TAMANHO_PAGINA, pagina * TAMANHO_PAGINA);

    return (
        <>
            <div className="titulo-pagina">
                <h1>Usuários</h1>
                <p>Cadastre, edite ou remova usuários da plataforma.</p>
            </div>

            {erro && <p className="alerta erro">{erro}</p>}
            {sucesso && <p className="alerta sucesso">{sucesso}</p>}

            <form className="cartao" onSubmit={salvar}>
                <h2>{idEdicao === null ? "Cadastrar" : "Editar"} Usuário</h2>

                <div className="grade-form">
                    <div className="campo-form">
                        <label htmlFor="nome">Nome completo</label>
                        <input id="nome" required maxLength={100} placeholder="Digite o nome completo..."
                            value={nome} onChange={(e) => setNome(e.target.value)} />
                    </div>

                    <div className="campo-form">
                        <label htmlFor="email">E-mail</label>
                        <input id="email" type="email" required maxLength={50} placeholder="Digite o e-mail..."
                            value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>

                    <div className="campo-form">
                        <label htmlFor="senha">Senha</label>
                        <input id="senha" type="password" required minLength={8} placeholder="Mínimo de 8 caracteres"
                            value={senha} onChange={(e) => setSenha(e.target.value)} />
                        {idEdicao !== null && <small>Informe a senha que o usuário deve passar a usar.</small>}
                    </div>
                </div>

                <div className="acoes-form">
                    <button type="button" className="botao-contorno" onClick={limpar}>
                        <i className="fa-solid fa-rotate"></i>
                        Limpar
                    </button>
                    <button type="submit" className="botao" disabled={salvando}>
                        <i className="fa-regular fa-floppy-disk"></i>
                        {salvando ? "Salvando..." : "Salvar Usuário"}
                    </button>
                </div>
            </form>

            <div className="cartao">
                <h2>Todos os Usuários</h2>

                <div className="barra-filtros">
                    <div className="campo-pesquisa">
                        <i className="fa-solid fa-magnifying-glass"></i>
                        <input placeholder="Buscar por nome ou e-mail..." value={busca}
                            onChange={(e) => { setBusca(e.target.value); setPagina(1); }} />
                    </div>

                    <select value={filtroTipo} onChange={(e) => { setFiltroTipo(e.target.value); setPagina(1); }}>
                        <option value="">Tipo de conta</option>
                        <option value="Usuario">Usuário</option>
                        <option value="Admin">Administrador</option>
                    </select>
                </div>

                {carregando && <p className="vazio">Carregando...</p>}
                {!carregando && filtrados.length === 0 && <p className="vazio">Nenhum usuário encontrado.</p>}

                {visiveis.length > 0 &&
                    <div className="tabela-rolagem">
                        <table className="tabela">
                            <thead>
                                <tr><th>Avatar</th><th>Nome</th><th>E-mail</th><th>Tipo</th><th>Status</th><th>Ações</th></tr>
                            </thead>
                            <tbody>
                                {visiveis.map((usuario) => (
                                    <tr key={usuario.idUsuario}>
                                        <td><span className="avatar">{usuario.nome.charAt(0)}</span></td>
                                        <td>{usuario.nome}</td>
                                        <td className="suave">{usuario.email}</td>
                                        <td className="suave">{usuario.tipoUsuario === "Admin" ? "Administrador" : "Usuário"}</td>
                                        <td><span className={`selo ${usuario.ativo ? "ativo" : "inativo"}`}>{usuario.ativo ? "Ativo" : "Inativo"}</span></td>
                                        <td>
                                            <div className="acoes">
                                                <button type="button" className="botao-tabela" title="Editar" onClick={() => iniciarEdicao(usuario)}>
                                                    <i className="fa-regular fa-pen-to-square"></i>
                                                </button>
                                                <button type="button" className="botao-tabela perigo" title="Remover" onClick={() => remover(usuario)}>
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

                <Paginacao total={filtrados.length} pagina={pagina} tamanho={TAMANHO_PAGINA} aoMudar={setPagina} rotulo="usuários" />
            </div>
        </>
    );
}

export default Usuarios;
