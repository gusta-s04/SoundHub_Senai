import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listarArtistas } from "../../api/artistas";
import { listarGeneros } from "../../api/generos";
import { listarMusicas } from "../../api/musicas";
import { listarPlaylists } from "../../api/playlists";
import { listarUsuarios } from "../../api/usuarios";
import "./Admin.css";

interface Totais {
    usuarios: number;
    musicas: number;
    artistas: number;
    playlists: number;
    generos: number;
}

function Painel() {

    const [totais, setTotais] = useState<Totais | null>(null);
    const [erro, setErro] = useState("");

    useEffect(() => {
        async function carregar() {
            try {
                const [usuarios, musicas, artistas, playlists, generos] = await Promise.all([
                    listarUsuarios(), listarMusicas(), listarArtistas(), listarPlaylists(), listarGeneros()
                ]);

                setTotais({
                    usuarios: usuarios.length,
                    musicas: musicas.length,
                    artistas: artistas.length,
                    playlists: playlists.length,
                    generos: generos.length
                });
            } catch (erro) {
                console.error("Erro ao carregar painel: ", erro);
                setErro("Não foi possível carregar os dados do painel.");
            }
        }

        carregar();
    }, []);

    const cartoes = [
        { icone: "fa-users", texto: "Usuários ativos", valor: totais?.usuarios, para: "/admin/usuarios" },
        { icone: "fa-music", texto: "Músicas", valor: totais?.musicas, para: "/admin/musicas" },
        { icone: "fa-microphone-lines", texto: "Artistas", valor: totais?.artistas, para: "/admin/artistas" },
        { icone: "fa-list-ul", texto: "Playlists", valor: totais?.playlists, para: undefined },
        { icone: "fa-tags", texto: "Categorias", valor: totais?.generos, para: undefined }
    ];

    return (
        <>
            <div className="titulo-pagina">
                <h1>Painel</h1>
                <p>Visão geral da plataforma SoundHub.</p>
            </div>

            {erro && <p className="alerta erro">{erro}</p>}

            <div className="painel-cartoes">
                {cartoes.map((cartao) => {
                    const conteudo = (
                        <>
                            <i className={`fa-solid ${cartao.icone}`}></i>
                            <strong>{cartao.valor ?? "–"}</strong>
                            <span>{cartao.texto}</span>
                        </>
                    );

                    return cartao.para
                        ? <Link key={cartao.texto} to={cartao.para} className="painel-cartao">{conteudo}</Link>
                        : <div key={cartao.texto} className="painel-cartao">{conteudo}</div>;
                })}
            </div>
        </>
    );
}

export default Painel;
