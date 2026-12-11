import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import CardMusica from "../../components/CardMusica";
import { listarGeneros } from "../../api/generos";
import { carregarCatalogo } from "../../services/catalogoService";
import type { Genero } from "../../types/genero";
import type { MusicaCompleta } from "../../types/musica";

function Explorar() {

    // a busca e o gênero ficam na URL (ex.: /explorar?busca=travis&genero=3)
    const [parametros, setParametros] = useSearchParams();
    const busca = (parametros.get("busca") ?? "").toLowerCase();
    const idGenero = Number(parametros.get("genero") ?? 0);

    const [musicas, setMusicas] = useState<MusicaCompleta[]>([]);
    const [generos, setGeneros] = useState<Genero[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        async function carregar() {
            try {
                const [catalogo, listaGeneros] = await Promise.all([carregarCatalogo(), listarGeneros()]);
                setMusicas(catalogo);
                setGeneros(listaGeneros);
            } catch (erro) {
                console.error("Erro ao carregar músicas: ", erro);
                setErro("Não foi possível carregar as músicas.");
            } finally {
                setCarregando(false);
            }
        }

        carregar();
    }, []);

    function escolherGenero(id: number) {
        const novos = new URLSearchParams(parametros);

        if (id === 0) novos.delete("genero");
        else novos.set("genero", String(id));

        setParametros(novos);
    }

    const filtradas = musicas.filter((musica) => {
        const combinaGenero = idGenero === 0 || musica.generos.some((g) => g.idGenero === idGenero);
        const combinaBusca = !busca
            || musica.nome.toLowerCase().includes(busca)
            || musica.artista.toLowerCase().includes(busca);

        return combinaGenero && combinaBusca;
    });

    return (
        <>
            <div className="titulo-pagina">
                <h1>Explorar</h1>
                <p>{busca ? `Resultados para "${parametros.get("busca")}"` : "Descubra novas músicas e estilos."}</p>
            </div>

            <div className="chips">
                <button type="button" className={`chip ${idGenero === 0 ? "ativo" : ""}`} onClick={() => escolherGenero(0)}>Todos</button>

                {generos.map((genero) => (
                    <button key={genero.idGenero} type="button"
                        className={`chip ${idGenero === genero.idGenero ? "ativo" : ""}`}
                        onClick={() => escolherGenero(genero.idGenero)}>
                        {genero.nome}
                    </button>
                ))}
            </div>

            {erro && <p className="alerta erro">{erro}</p>}
            {carregando && <p className="vazio">Carregando músicas...</p>}
            {!carregando && !erro && filtradas.length === 0 && <p className="vazio">Nenhuma música encontrada.</p>}

            <div className="grade-musicas">
                {filtradas.map((musica) => <CardMusica key={musica.idMusica} musica={musica} />)}
            </div>
        </>
    );
}

export default Explorar;
