import { Navigate, Outlet } from "react-router-dom";
import { obterUsuario, sessaoValida } from "../services/sessaoService";
import type { Usuario } from "../types/usuario";

interface Props {
    perfilPermitido?: Usuario["tipoUsuario"];
}

// Protege rotas que exigem autenticação (e, opcionalmente, um perfil específico)
function RotaProtegida({ perfilPermitido }: Props) {

    if (!sessaoValida()) {
        return <Navigate to="/" replace />;
    }

    const usuario = obterUsuario();

    if (!usuario) {
        return <Navigate to="/" replace />;
    }

    // Usuário logado, mas sem permissão para esta área: volta para o início
    if (perfilPermitido && usuario.tipoUsuario !== perfilPermitido) {
        return <Navigate to="/home" replace />;
    }

    return <Outlet />;
}

export default RotaProtegida;
