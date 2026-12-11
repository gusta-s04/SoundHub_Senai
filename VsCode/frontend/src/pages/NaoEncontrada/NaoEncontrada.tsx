import { Link } from "react-router-dom";
import Logo from "../../components/Logo";
import "./NaoEncontrada.css";

// Alturas (em %) das barras da onda decorativa, de ponta a ponta
const barras = [3, 4, 8, 16, 26, 38, 46, 36, 18, 14, 22, 30, 42, 66, 100, 62, 14, 36, 48, 68, 44, 30, 22, 36, 16, 12, 34, 58, 82, 64, 38, 22, 18, 40, 52, 66, 42, 28, 16, 6, 4];

function NaoEncontrada() {
    return (
        <main className="pagina-404">
            <Logo tamanho={32} />

            <div className="onda-404" aria-hidden="true">
                {barras.map((altura, indice) => {
                    // barras do centro ficam cinzas; as das pontas, azuis
                    const centro = indice > 11 && indice < 29 && indice % 2 === 0;
                    return <span key={indice} className={centro ? "cinza" : ""} style={{ height: `${altura}%` }} />;
                })}
            </div>

            <h1>404</h1>
            <h2>Página não encontrada</h2>
            <p>O conteúdo que você procura não foi encontrado, teve seu endereço alterado ou está temporariamente indisponível.</p>

            <Link to="/home" className="botao-404">Início</Link>
        </main>
    );
}

export default NaoEncontrada;
