import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import MenuUsuario from "./MenuUsuario";

interface Props {
    admin: boolean;
}

function Cabecalho({ admin }: Props) {

    const navigate = useNavigate();
    const [parametros] = useSearchParams();
    const [busca, setBusca] = useState(parametros.get("busca") ?? "");

    function gerenciarBusca(evento: React.SubmitEvent<HTMLFormElement>) {
        evento.preventDefault();
        navigate(`/explorar?busca=${encodeURIComponent(busca.trim())}`);
    }

    return (
        <header className="cabecalho">
            {!admin &&
                <form className="campo-pesquisa" onSubmit={gerenciarBusca}>
                    <i className="fa-solid fa-magnifying-glass"></i>
                    <input type="search" placeholder="Buscar músicas, artistas..."
                        value={busca} onChange={(evento) => setBusca(evento.target.value)} />
                </form>
            }

            <div className="cabecalho-direita">
                <button type="button" className="botao-icone" aria-label="Notificações">
                    <i className="fa-regular fa-bell"></i>
                </button>

                <MenuUsuario />
            </div>
        </header>
    );
}

export default Cabecalho;
