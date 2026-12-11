interface Props {
    tamanho?: number; // tamanho da fonte em px
    somenteIcone?: boolean;
}

// Logo do SoundHub desenhada em SVG (barras de onda sonora + nome)
function Logo({ tamanho = 28, somenteIcone = false }: Props) {

    // alturas das 7 barras (a barra central é a destacada)
    const alturas = [13, 19, 28, 44, 28, 19, 13];

    return (
        <span className="logo-soundhub" style={{ fontSize: tamanho }} aria-label="SoundHub">
            <svg viewBox="0 0 62 44" aria-hidden="true">
                {alturas.map((altura, indice) => (
                    <rect
                        key={indice}
                        x={indice * 9 + 1}
                        y={(44 - altura) / 2}
                        width="4.6"
                        height={altura}
                        rx="2.3"
                        fill={indice === 3 ? "var(--primario)" : "#fff"}
                    />
                ))}
            </svg>

            {!somenteIcone && <span>Sound<b>Hub</b></span>}
        </span>
    );
}

export default Logo;
