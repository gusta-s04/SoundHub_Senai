import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { encerrarSessao, obterUsuario } from "../services/sessaoService";

function MenuUsuario() {

    const navigate = useNavigate();
    const [menuAberto, setMenuAberto] = useState(false);
    const [usuario, setUsuario] = useState(obterUsuario);
    const caixa = useRef<HTMLDivElement>(null);

    function gerenciarLogout() {
        encerrarSessao();
        navigate("/", { replace: true });
    }

    // Atualiza os dados quando o perfil é alterado
    useEffect(() => {
        function atualizarUsuario() {
            setUsuario(obterUsuario());
        }

        // Fecha o menu ao clicar fora dele
        function fecharAoClicarFora(evento: MouseEvent) {
            if (caixa.current && !caixa.current.contains(evento.target as Node)) {
                setMenuAberto(false);
            }
        }

        window.addEventListener("usuarioAtualizado", atualizarUsuario);
        document.addEventListener("mousedown", fecharAoClicarFora);

        return () => {
            window.removeEventListener("usuarioAtualizado", atualizarUsuario);
            document.removeEventListener("mousedown", fecharAoClicarFora);
        };
    }, []);

    return (
        <div className="menu-usuario" ref={caixa}>
            <button className="usuario" type="button" onClick={() => setMenuAberto(!menuAberto)} aria-label="Menu do usuário">
                <span className="avatar">{usuario?.nome.charAt(0)}</span>
            </button>

            <div className={`opcoes-usuario ${menuAberto ? "aberto" : ""}`}>
                <div className="identificacao">
                    <strong>{usuario?.nome}</strong>
                    {usuario?.email}
                </div>

                <Link to="/perfil" onClick={() => setMenuAberto(false)}>
                    <i className="fa-solid fa-user"></i>
                    Meu Perfil
                </Link>

                {usuario?.tipoUsuario === "Admin" &&
                    <Link to="/admin" onClick={() => setMenuAberto(false)}>
                        <i className="fa-solid fa-crown"></i>
                        Painel admin
                    </Link>
                }

                <button type="button" onClick={gerenciarLogout}>
                    <i className="fa-solid fa-right-from-bracket"></i>
                    Sair
                </button>
            </div>
        </div>
    );
}

export default MenuUsuario;
