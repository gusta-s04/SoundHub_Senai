import { Outlet, useLocation } from "react-router-dom";
import MenuLateral from "./MenuLateral";
import Cabecalho from "./Cabecalho";

// Estrutura comum das páginas autenticadas: menu lateral + cabeçalho + conteúdo
function LayoutApp() {

    const { pathname } = useLocation();
    const admin = pathname.startsWith("/admin");

    return (
        <div className="app">
            <MenuLateral admin={admin} />

            <div className="app-principal">
                <Cabecalho admin={admin} />

                <main className="app-conteudo">
                    {/* Outlet: exibe a página filha da rota atual */}
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default LayoutApp;
