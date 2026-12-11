import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Logo from "../../components/Logo";
import { fazerLogin } from "../../api/autenticacao";
import { obterUsuario, salvarSessao, sessaoValida } from "../../services/sessaoService";
import "./Login.css";

function Login() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [lembrar, setLembrar] = useState(true);
    const [erro, setErro] = useState("");
    const [aviso, setAviso] = useState("");
    const [carregando, setCarregando] = useState(false);

    // Se já existe uma sessão válida, não precisa fazer login de novo
    if (sessaoValida()) {
        const destino = obterUsuario()?.tipoUsuario === "Admin" ? "/admin" : "/home";
        return <Navigate to={destino} replace />;
    }

    async function gerenciarLogin(evento: React.SubmitEvent<HTMLFormElement>) {
        evento.preventDefault();

        setErro("");
        setAviso("");
        setCarregando(true);

        try {
            const resposta = await fazerLogin(email, senha);

            salvarSessao(resposta, lembrar);

            // Administradores entram direto no painel
            navigate(resposta.usuario.tipoUsuario === "Admin" ? "/admin" : "/home", { replace: true });
        } catch (erro) {
            console.error("Erro ao realizar login: ", erro);
            setErro("E-mail ou senha inválidos.");
        } finally {
            setCarregando(false);
        }
    }

    return (
        <main className="area-login">
            <section className="cartao-login">

                <div className="logo-login">
                    <Logo tamanho={44} />
                </div>

                <p className="descricao-login">Crie playlists, marque o que já ouviu e descubra novos estilos.</p>

                <form onSubmit={gerenciarLogin}>

                    <div className="campo-login">
                        <i className="fa-solid fa-envelope"></i>
                        <input type="email" name="email" placeholder="E-mail" required
                            value={email} onChange={(evento) => setEmail(evento.target.value)} />
                    </div>

                    <div className="campo-login">
                        <i className="fa-solid fa-lock"></i>
                        <input type="password" name="senha" placeholder="Senha" required
                            value={senha} onChange={(evento) => setSenha(evento.target.value)} />
                    </div>

                    {erro && <p className="erro-login">{erro}</p>}
                    {aviso && <p className="aviso-login">{aviso}</p>}

                    <div className="opcoes-login">
                        <label className="lembrar">
                            <input type="checkbox" name="lembrar" checked={lembrar}
                                onChange={(evento) => setLembrar(evento.target.checked)} />
                            <span>Lembrar de mim</span>
                        </label>

                        <a href="#" onClick={(evento) => {
                            evento.preventDefault();
                            setAviso("Para redefinir sua senha, contate um administrador.");
                        }}>Esqueceu a senha?</a>
                    </div>

                    <button type="submit" className="botao-entrar" disabled={carregando}>
                        {carregando ? "Entrando..." : "Entrar"}
                    </button>
                </form>

                <p className="mensagem-cadastro">Ainda não tem conta? <a href="#" onClick={(evento) => {
                    evento.preventDefault();
                    setAviso("Peça a um administrador para cadastrar você.");
                }}>Contate um administrador</a></p>
            </section>
        </main>
    );
}

export default Login;
