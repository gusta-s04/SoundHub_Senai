import { useMemo } from "react";

interface Props {
    semente?: number;      // muda o desenho da onda de acordo com a música
    barras?: number;
    progresso?: number;    // de 0 a 1 (parte já "tocada")
    altura?: number;
    aoClicar?: (fracao: number) => void;
}

// Gera as alturas (de 0 a 1) das barras. Determinística: a mesma semente gera a mesma onda.
function gerarAlturas(semente: number, barras: number) {
    let valor = semente * 9301 + 49297;

    return Array.from({ length: barras }, (_, indice) => {
        valor = (valor * 9301 + 49297) % 233280;
        const aleatorio = valor / 233280;
        const envelope = Math.pow(Math.sin((indice / (barras - 1)) * Math.PI), 0.7);

        return Math.max(0.06, envelope * (0.3 + 0.7 * aleatorio));
    });
}

// Desenha uma onda sonora decorativa (determinística: a mesma semente gera a mesma onda)
function Onda({ semente = 1, barras = 90, progresso = 0, altura = 70, aoClicar }: Props) {

    const alturas = useMemo(() => gerarAlturas(semente, barras), [semente, barras]);

    function gerenciarClique(evento: React.MouseEvent<HTMLDivElement>) {
        if (!aoClicar) return;

        const caixa = evento.currentTarget.getBoundingClientRect();
        aoClicar((evento.clientX - caixa.left) / caixa.width);
    }

    return (
        <div
            className="onda"
            style={{ height: altura, cursor: aoClicar ? "pointer" : "default" }}
            onClick={gerenciarClique}
        >
            {alturas.map((valor, indice) => (
                <span
                    key={indice}
                    className={indice / barras <= progresso ? "tocada" : ""}
                    style={{ height: `${valor * 100}%` }}
                />
            ))}
        </div>
    );
}

export default Onda;
