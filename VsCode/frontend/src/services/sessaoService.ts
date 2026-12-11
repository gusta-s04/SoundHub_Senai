import type { RespostaLogin } from "../types/auth";
import type { Usuario } from "../types/usuario";

// A sessão fica no sessionStorage (some ao fechar a aba) ou, quando o usuário
// marca "Lembrar de mim", no localStorage (continua após fechar o navegador).

function lerItem(chave: string) {
    return sessionStorage.getItem(chave) ?? localStorage.getItem(chave);
}

export function salvarSessao(dados: RespostaLogin, lembrar: boolean = false) {
    encerrarSessao();

    const armazenamento = lembrar ? localStorage : sessionStorage;

    armazenamento.setItem("token", dados.token);
    armazenamento.setItem("usuario", JSON.stringify(dados.usuario));
    armazenamento.setItem("expiracaoUtc", dados.expiracaoUtc);
}

export function obterToken() {
    return lerItem("token");
}

export function obterUsuario() {
    const usuario = lerItem("usuario");

    return usuario ? JSON.parse(usuario) as Usuario : null;
}

// Atualiza os dados do usuário guardados na sessão (ex.: após editar o perfil)
export function atualizarUsuarioSessao(usuario: Usuario) {
    const armazenamento = localStorage.getItem("token") ? localStorage : sessionStorage;

    armazenamento.setItem("usuario", JSON.stringify(usuario));

    // avisa os componentes (como o menu do usuário) que os dados mudaram
    window.dispatchEvent(new Event("usuarioAtualizado"));
}

export function encerrarSessao() {
    for (const armazenamento of [sessionStorage, localStorage]) {
        armazenamento.removeItem("token");
        armazenamento.removeItem("usuario");
        armazenamento.removeItem("expiracaoUtc");
    }
}

export function sessaoValida() {
    const token = obterToken();
    const expiracaoUtc = lerItem("expiracaoUtc");

    if (!token || !expiracaoUtc) {
        return false;
    }

    return new Date(expiracaoUtc).getTime() > Date.now();
}
