import { useEffect, useState } from "react";
import { listarArtistas } from "../../api/artistas";
import { listarFavoritos } from "../../api/favoritos";
import { listarMusicas } from "../../api/musicas";
import { listarPlaylists } from "../../api/playlists";
import { editarUsuario } from "../../api/usuarios";
import { mensagemDeErro } from "../../services/formatadores";
import { atualizarUsuarioSessao, obterUsuario } from "../../services/sessaoService";
import "./Perfil.css";

interface Estatisticas {
    favoritos: number;
    playlists: number;
    musicas: number;
    artistas: number;
}

function Perfil() {

    const usuario = obterUsuario();

    const [nome, setNome] = useState(usuario?.nome ?? "");
    const [email, setEmail] = useState(usuario?.email ?? "");
    const [senha, setSenha] = useState("");
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [estatisticas, setEstatisticas] = useState<Estatisticas | null>(null);

    useEffect(() => {
        async function carregar() {
            try {
                const [favoritos, playlists, musicas, artistas] = await Promise.all([
                    listarFavoritos(), listarPlaylists(), listarMusicas(), listarArtistas()
                ]);

                setEstatisticas({
                    favoritos: favoritos.length,
                    playlists: playlists.filter((p) => p.idUsuario === usuario?.idUsuario).length,
                    musicas: musicas.length,
                    artistas: artistas.length
                });
            } catch (erro) {
                console.error("Erro ao carregar estatísticas: ", erro);
            }
        }

        carregar();
    }, [usuario?.idUsuario]);

    async function salvar(evento: React.SubmitEvent<HTMLFormElement>) {
        evento.preventDefault();

        if (!usuario) return;

        setErro("");
        setSucesso("");
        setSalvando(true);

        try {
            await editarUsuario(usuario.idUsuario, { nome: nome.trim(), email: email.trim(), senha });

            // atualiza a sessão para o nome novo aparecer no menu
            atualizarUsuarioSessao({ ...usuario, nome: nome.trim(), email: email.trim() });

            setSenha("");
            setSucesso("Perfil atualizado com sucesso!");
        } catch (erro) {
            console.error("Erro ao atualizar perfil: ", erro);
            setErro(mensagemDeErro(erro, "Não foi possível atualizar o perfil."));
        } finally {
            setSalvando(false);
        }
    }

    const cartoes = [
        { icone: "fa-heart", valor: estatisticas?.favoritos, texto: "Favoritas" },
        { icone: "fa-list-ul", valor: estatisticas?.playlists, texto: "Playlists criadas" },
        { icone: "fa-music", valor: estatisticas?.musicas, texto: "Músicas no catálogo" },
        { icone: "fa-microphone-lines", valor: estatisticas?.artistas, texto: "Artistas" }
    ];

    return (
        <>
            <div className="titulo-pagina">
                <h1>Meu Perfil</h1>
                <p>Gerencie suas informações e preferências.</p>
            </div>

            <div className="perfil-grade">
                <aside className="cartao perfil-resumo">
                    <span className="avatar grande">{usuario?.nome.charAt(0)}</span>
                    <h2>{usuario?.nome}</h2>
                    <p>{usuario?.email}</p>
                    <span className="plano">
                        <i className={`fa-solid ${usuario?.tipoUsuario === "Admin" ? "fa-crown" : "fa-user"}`}></i>
                        {usuario?.tipoUsuario === "Admin" ? "Administrador" : "Usuário"}
                    </span>
                </aside>

                <form className="cartao" onSubmit={salvar}>
                    <h2>Informações</h2>

                    {erro && <p className="alerta erro">{erro}</p>}
                    {sucesso && <p className="alerta sucesso">{sucesso}</p>}

                    <div className="grade-form">
                        <div className="campo-form">
                            <label htmlFor="nome">Nome</label>
                            <input id="nome" required maxLength={100} value={nome} onChange={(e) => setNome(e.target.value)} />
                        </div>

                        <div className="campo-form">
                            <label htmlFor="email">E-mail</label>
                            <input id="email" type="email" required maxLength={50} value={email} onChange={(e) => setEmail(e.target.value)} />
                        </div>

                        <div className="campo-form largo">
                            <label htmlFor="senha">Senha</label>
                            <input id="senha" type="password" required minLength={8} value={senha}
                                onChange={(e) => setSenha(e.target.value)} placeholder="Mínimo de 8 caracteres" />
                            <small>Para salvar, informe a senha que deseja usar (a atual ou uma nova).</small>
                        </div>
                    </div>

                    <div className="acoes-form">
                        <button type="submit" className="botao" disabled={salvando}>
                            <i className="fa-regular fa-floppy-disk"></i>
                            {salvando ? "Salvando..." : "Salvar alterações"}
                        </button>
                    </div>
                </form>
            </div>

            <div className="cartao">
                <h2>Suas estatísticas</h2>

                <div className="estatisticas">
                    {cartoes.map((cartao) => (
                        <div key={cartao.texto} className="estatistica">
                            <i className={`fa-solid ${cartao.icone}`}></i>
                            <strong>{cartao.valor ?? "–"}</strong>
                            <span>{cartao.texto}</span>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}

export default Perfil;
