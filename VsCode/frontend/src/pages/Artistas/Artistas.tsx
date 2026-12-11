import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listarArtistas } from "../../api/artistas";
import { listarMusicas } from "../../api/musicas";
import type { Artista } from "../../types/artista";
import "./Artistas.css";

function Artistas() {

    const [artistas, setArtistas] = useState<Artista[]>([]);
    const [contagem, setContagem] = useState<Record<number, number>>({});
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        async function carregar() {
            try {
                const [listaArtistas, musicas] = await Promise.all([listarArtistas(), listarMusicas()]);

                // conta quantas músicas cada artista possui
                const totais: Record<number, number> = {};
                musicas.forEach((m) => { totais[m.idArtista] = (totais[m.idArtista] ?? 0) + 1; });

                setArtistas(listaArtistas);
                setContagem(totais);
            } catch (erro) {
                console.error("Erro ao carregar artistas: ", erro);
                setErro("Não foi possível carregar os artistas.");
            } finally {
                setCarregando(false);
            }
        }

        carregar();
    }, []);

    return (
        <>
            <div className="titulo-pagina">
                <h1>Artistas</h1>
                <p>Conheça quem faz parte do SoundHub.</p>
            </div>

            {erro && <p className="alerta erro">{erro}</p>}
            {carregando && <p className="vazio">Carregando artistas...</p>}
            {!carregando && !erro && artistas.length === 0 && <p className="vazio">Nenhum artista cadastrado.</p>}

            <div className="grade-artistas">
                {artistas.map((artista) => (
                    <Link key={artista.idArtista} to={`/explorar?busca=${encodeURIComponent(artista.nome)}`} className="card-artista">
                        <span className="avatar">{artista.nome.charAt(0)}</span>
                        <h3>{artista.nome}</h3>
                        <small>{contagem[artista.idArtista] ?? 0} música(s)</small>
                        {artista.descricao && <p>{artista.descricao}</p>}
                    </Link>
                ))}
            </div>
        </>
    );
}

export default Artistas;
