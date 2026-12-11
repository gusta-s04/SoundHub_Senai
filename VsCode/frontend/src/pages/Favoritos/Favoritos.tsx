import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listarFavoritos, removerFavorito } from "../../api/favoritos";
import { carregarCatalogo } from "../../services/catalogoService";
import { formatarDuracao } from "../../services/formatadores";
import type { MusicaCompleta } from "../../types/musica";

function Favoritos() {

    const [favoritas, setFavoritas] = useState<MusicaCompleta[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        async function carregar() {
            try {
                const [favoritos, catalogo] = await Promise.all([listarFavoritos(), carregarCatalogo()]);
                const ids = new Set(favoritos.map((f) => f.idMusica));

                setFavoritas(catalogo.filter((musica) => ids.has(musica.idMusica)));
            } catch (erro) {
                console.error("Erro ao carregar favoritos: ", erro);
                setErro("Não foi possível carregar seus favoritos.");
            } finally {
                setCarregando(false);
            }
        }

        carregar();
    }, []);

    async function gerenciarRemocao(idMusica: number) {
        try {
            await removerFavorito(idMusica);
            setFavoritas((atuais) => atuais.filter((m) => m.idMusica !== idMusica));
        } catch (erro) {
            console.error("Erro ao remover favorito: ", erro);
            setErro("Não foi possível remover a música dos favoritos.");
        }
    }

    return (
        <>
            <div className="titulo-pagina">
                <h1>Favoritos</h1>
                <p>Suas músicas curtidas em um só lugar.</p>
            </div>

            {erro && <p className="alerta erro">{erro}</p>}

            <div className="cartao">
                {carregando && <p className="vazio">Carregando...</p>}
                {!carregando && favoritas.length === 0 &&
                    <p className="vazio">Você ainda não favoritou nenhuma música. <Link to="/explorar">Explorar músicas</Link></p>}

                {favoritas.length > 0 &&
                    <div className="tabela-rolagem">
                        <table className="tabela">
                            <thead>
                                <tr><th>Música</th><th>Artista</th><th>Duração</th><th></th></tr>
                            </thead>
                            <tbody>
                                {favoritas.map((musica) => (
                                    <tr key={musica.idMusica}>
                                        <td>
                                            <div className="celula-musica">
                                                <div className="capa-mini">
                                                    {musica.capaUrl ? <img src={musica.capaUrl} alt="" /> : <i className="fa-solid fa-music"></i>}
                                                </div>
                                                <Link to={`/musica/${musica.idMusica}`}>{musica.nome}</Link>
                                            </div>
                                        </td>
                                        <td className="suave">{musica.artista}</td>
                                        <td className="suave">{formatarDuracao(musica.duracao)}</td>
                                        <td>
                                            <button type="button" className="botao-tabela perigo" title="Remover dos favoritos"
                                                onClick={() => gerenciarRemocao(musica.idMusica)}>
                                                <i className="fa-solid fa-heart-crack"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                }
            </div>
        </>
    );
}

export default Favoritos;
