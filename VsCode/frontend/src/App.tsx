import { BrowserRouter, Route, Routes } from "react-router-dom";
import Login from "./pages/Login/Login";
import Home from "./pages/Home/Home";
import Explorar from "./pages/Explorar/Explorar";
import Favoritos from "./pages/Favoritos/Favoritos";
import Playlists from "./pages/Playlists/Playlists";
import Artistas from "./pages/Artistas/Artistas";
import Detalhes from "./pages/Detalhes/Detalhes";
import Perfil from "./pages/Perfil/Perfil";
import Painel from "./pages/Admin/Painel";
import UsuariosAdmin from "./pages/Admin/Usuarios";
import MusicasAdmin from "./pages/Admin/Musicas";
import ArtistasAdmin from "./pages/Admin/Artistas";
import NaoEncontrada from "./pages/NaoEncontrada/NaoEncontrada";
import RotaProtegida from "./routes/RotaProtegida";
import LayoutApp from "./components/LayoutApp";

function App() {
    return (
        // habilita a navegação entre páginas
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Login />} />

                {/* Só é possível acessar estas páginas se estiver autenticado */}
                <Route element={<RotaProtegida />}>
                    {/* LayoutApp: menu lateral + cabeçalho compartilhados */}
                    <Route element={<LayoutApp />}>
                        <Route path="/home" element={<Home />} />
                        <Route path="/explorar" element={<Explorar />} />
                        <Route path="/favoritos" element={<Favoritos />} />
                        <Route path="/playlists" element={<Playlists />} />
                        <Route path="/artistas" element={<Artistas />} />
                        <Route path="/musica/:id" element={<Detalhes />} />
                        <Route path="/perfil" element={<Perfil />} />
                    </Route>
                </Route>

                {/* Rotas exclusivas para administradores */}
                <Route element={<RotaProtegida perfilPermitido="Admin" />}>
                    <Route element={<LayoutApp />}>
                        <Route path="/admin" element={<Painel />} />
                        <Route path="/admin/usuarios" element={<UsuariosAdmin />} />
                        <Route path="/admin/musicas" element={<MusicasAdmin />} />
                        <Route path="/admin/artistas" element={<ArtistasAdmin />} />
                    </Route>
                </Route>

                {/* Qualquer endereço que não existe */}
                <Route path="*" element={<NaoEncontrada />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
