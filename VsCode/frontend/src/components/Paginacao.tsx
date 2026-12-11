interface Props {
    total: number;
    pagina: number;
    tamanho: number;
    aoMudar: (pagina: number) => void;
    rotulo?: string;
}

function Paginacao({ total, pagina, tamanho, aoMudar, rotulo = "itens" }: Props) {

    const totalPaginas = Math.max(1, Math.ceil(total / tamanho));
    const inicio = total === 0 ? 0 : (pagina - 1) * tamanho + 1;
    const fim = Math.min(pagina * tamanho, total);

    return (
        <div className="paginacao">
            <span>Mostrando {inicio}–{fim} de {total} {rotulo}</span>

            <div>
                <button type="button" disabled={pagina <= 1} onClick={() => aoMudar(pagina - 1)}>
                    <i className="fa-solid fa-chevron-left"></i>
                </button>

                {Array.from({ length: totalPaginas }, (_, i) => i + 1)
                    .filter((n) => n === 1 || n === totalPaginas || Math.abs(n - pagina) <= 1)
                    .map((n) => (
                        <button key={n} type="button" className={n === pagina ? "atual" : ""} onClick={() => aoMudar(n)}>
                            {n}
                        </button>
                    ))}

                <button type="button" disabled={pagina >= totalPaginas} onClick={() => aoMudar(pagina + 1)}>
                    <i className="fa-solid fa-chevron-right"></i>
                </button>
            </div>
        </div>
    );
}

export default Paginacao;
