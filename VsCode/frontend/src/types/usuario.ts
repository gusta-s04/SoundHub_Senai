export interface Usuario {
    idUsuario: number;
    nome: string;
    email: string;
    tipoUsuario: "Admin" | "Usuario";
    ativo: boolean;
}
