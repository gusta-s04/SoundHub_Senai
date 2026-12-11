
import { api } from "./api";

export async function enviarAudio(arquivo: File): Promise<string> {
    const formData = new FormData();
    formData.append("arquivo", arquivo);

    const resposta = await api.post("Upload/audio", formData);

    return resposta.data.urlAudio;
}

export async function enviarCapa(arquivo: File): Promise<string> {
    const formData = new FormData();
    formData.append("arquivo", arquivo);

    const resposta = await api.post("Upload/capa", formData);

    return resposta.data.urlCapa;
}

    
