import { Link } from "react-router-dom";
import type { MusicaCompleta } from "../types/musica";

interface Props {
    musica: MusicaCompleta;
}

function CardMusica({ musica }: Props) {
    return (
        <Link to={`/musica/${musica.idMusica}`} className="card-musica">
            <div className="capa">
                {musica.capaUrl
                    ? <img src={musica.capaUrl} alt={musica.nome} />
                    : <i className="fa-solid fa-music"></i>}
            </div>

            <h3>{musica.nome}</h3>
            <p>{musica.artista}</p>
        </Link>
    );
}

export default CardMusica;
