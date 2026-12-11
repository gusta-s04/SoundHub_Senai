import { NavLink, useNavigate } from "react-router-dom";
import Logo from "./Logo";
import { encerrarSessao } from "../services/sessaoService";

interface Item {
    para: string;
    icone: string;
    texto: string;
    exato?: boolean;
}

const itensUsuario: Item[] = [
    { para: "/home", icone: "fa-house", texto: "Início" },
    { para: "/explorar", icone: "fa-compass", texto: "Explorar" },
    { para: "/favoritos", icone: "fa-heart", texto: "Favoritos" },
    { para: "/playlists", icone: "fa-list-ul", texto: "Playlists" },
    { para: "/artistas", icone: "fa-user", texto: "Artistas" }
];

const itensAdmin: Item[] = [
    { para: "/admin", icone: "fa-house", texto: "Painel", exato: true },
    { para: "/admin/usuarios", icone: "fa-users", texto: "Usuários" },
    { para: "/admin/musicas", icone: "fa-music", texto: "Músicas" },
    { para: "/admin/artistas", icone: "fa-microphone-lines", texto: "Artistas" }
];

interface Props {
    admin: boolean;
}

function MenuLateral({ admin }: Props) {

    const navigate = useNavigate();
    const itens = admin ? itensAdmin : itensUsuario;

    function gerenciarLogout() {
        encerrarSessao();
        navigate("/", { replace: true });
    }

    return (
        <aside className="menu-lateral">
            <Logo />

            <nav className="menu-navegacao">
                {itens.map((item) => (
                    <NavLink key={item.para} to={item.para} end={item.exato ?? false}
                        className={({ isActive }) => (isActive ? "ativo" : "")}>
                        <i className={`fa-solid ${item.icone}`}></i>
                        <span>{item.texto}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="menu-separador"></div>

            <nav className="menu-navegacao">
                {admin
                    ? <NavLink to="/home"><i className="fa-solid fa-arrow-up-right-from-square"></i><span>Ver o app</span></NavLink>
                    : <NavLink to="/perfil" className={({ isActive }) => (isActive ? "ativo" : "")}><i className="fa-solid fa-gear"></i><span>Meu Perfil</span></NavLink>}

                <button type="button" onClick={gerenciarLogout}>
                    <i className="fa-solid fa-right-from-bracket"></i>
                    <span>Sair</span>
                </button>
            </nav>

            {admin &&
                <div className="menu-rodape selo-admin">
                    <i className="fa-solid fa-crown"></i>
                    <strong>SoundHub Admin</strong>
                    <span>Painel administrativo</span>
                </div>
            }
        </aside>
    );
}

export default MenuLateral;
