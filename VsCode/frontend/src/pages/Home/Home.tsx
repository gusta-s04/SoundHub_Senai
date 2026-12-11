import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CardMusica from "../../components/CardMusica";
import Onda from "../../components/Onda";
import { listarGeneros } from "../../api/generos";
import { carregarCatalogo } from "../../services/catalogoService";
import type { Genero } from "../../types/genero";
import type { MusicaCompleta } from "../../types/musica";
import "./Home.css";

function Home() {

    const [musicas, setMusicas] = useState<MusicaCompleta[]>([]);
    const [generos, setGeneros] = useState<Genero[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    // Carrega músicas e gêneros assim que a página abre
    useEffect(() => {
        async function carregar() {
            try {
                const [catalogo, listaGeneros] = await Promise.all([carregarCatalogo(), listarGeneros()]);
                setMusicas(catalogo);
                setGeneros(listaGeneros);
            } catch (erro) {
                console.error("Erro ao carregar a página inicial: ", erro);
                setErro("Não foi possível carregar o catálogo. Verifique se a API está em execução.");
            } finally {
                setCarregando(false);
            }
        }

        carregar();
    }, []);

    // Músicas mais recentes primeiro
    const emAlta = [...musicas].sort((a, b) => b.idMusica - a.idMusica).slice(0, 8);
    const primeira = musicas[0];

    return (
        <>
            <section className="destaque">
                <div className="destaque-texto">
                    <span className="destaque-etiqueta">SOUNDHUB</span>
                    <h1>Sua música,<br /><em>do seu jeito.</em></h1>
                    <p>Descubra, ouça e viva a melhor experiência musical.</p>

                    <Link to={primeira ? `/musica/${primeira.idMusica}` : "/explorar"} className="botao">
                        <i className="fa-solid fa-play"></i>
                        Começar a ouvir
                    </Link>
                </div>

                <div className="destaque-onda" aria-hidden="true">
                    <Onda semente={7} barras={70} altura={230} progresso={1} />
                </div>
            </section>

            {erro && <p className="alerta erro" style={{ marginTop: 24 }}>{erro}</p>}

            <div className="titulo-secao">
                <h2>Mixes para você</h2>
                <Link to="/explorar">Ver mais →</Link>
            </div>

            {generos.length === 0 && !carregando && !erro && <p className="vazio">Nenhum gênero cadastrado.</p>}

            <div className="mixes">
                {generos.map((genero, indice) => (
                    <Link key={genero.idGenero} to={`/explorar?genero=${genero.idGenero}`}
                        className={`mix mix-${indice % 5}`}>
                        <div>
                            <strong>Mix de {genero.nome}</strong>
                            <span>Baseado no que você ouve</span>
                        </div>
                        <i className="fa-regular fa-circle-play"></i>
                    </Link>
                ))}
            </div>

            <div className="titulo-secao">
                <h2>Em alta no SoundHub</h2>
                <Link to="/explorar">Ver mais →</Link>
            </div>

            {carregando && <p className="vazio">Carregando músicas...</p>}
            {!carregando && !erro && emAlta.length === 0 &&
                <p className="vazio">Ainda não há músicas cadastradas. Um administrador pode adicioná-las no painel.</p>}

            <div className="grade-musicas">
                {emAlta.map((musica) => <CardMusica key={musica.idMusica} musica={musica} />)}
            </div>
        </>
    );
}

export default Home;
