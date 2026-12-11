// Converte segundos em "m:ss" (ex.: 312 -> "5:12")
export function formatarDuracao(segundos: number) {
    if (!Number.isFinite(segundos) || segundos < 0) {
        return "0:00";
    }

    const minutos = Math.floor(segundos / 60);
    const resto = Math.floor(segundos % 60);

    return `${minutos}:${String(resto).padStart(2, "0")}`;
}

// Converte "mm:ss" (ou apenas segundos) em segundos. Retorna null se for inválido.
export function converterDuracao(texto: string): number | null {
    const partes = texto.trim().split(":");

    if (partes.length === 1 && /^\d+$/.test(partes[0])) {
        return Number(partes[0]);
    }

    if (partes.length === 2 && /^\d+$/.test(partes[0]) && /^\d{1,2}$/.test(partes[1])) {
        const total = Number(partes[0]) * 60 + Number(partes[1]);
        return total > 0 ? total : null;
    }

    return null;
}

export function formatarData(iso: string | null | undefined) {
    if (!iso) {
        return "—";
    }

    const data = new Date(iso);

    return Number.isNaN(data.getTime()) ? "—" : data.toLocaleDateString("pt-BR");
}

export function obterAno(iso: string | null | undefined) {
    return iso ? iso.substring(0, 4) : "";
}

// Extrai uma mensagem amigável de um erro do axios
export function mensagemDeErro(erro: unknown, padrao: string) {
    const resposta = (erro as { response?: { data?: unknown; status?: number } })?.response;

    if (typeof resposta?.data === "string" && resposta.data.length < 200) {
        return resposta.data;
    }

    const mensagem = (resposta?.data as { mensagem?: string; title?: string } | undefined);

    if (mensagem?.mensagem) {
        return mensagem.mensagem;
    }

    if (resposta?.status === 403) {
        return "Você não tem permissão para realizar esta ação.";
    }

    return padrao;
}
