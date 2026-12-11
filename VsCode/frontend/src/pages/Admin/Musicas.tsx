import { useEffect, useState } from "react";
import type React from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Paginacao from "../../components/Paginacao";
import { listarArtistas } from "../../api/artistas";
import {
  adicionarGeneroNaMusica,
  listarGeneros,
  removerGeneroDaMusica,
} from "../../api/generos";
import {
  cadastrarMusica,
  editarMusica,
  excluirMusica,
} from "../../api/musicas";
import { carregarCatalogo } from "../../services/catalogoService";
import {
  converterDuracao,
  formatarDuracao,
  mensagemDeErro,
} from "../../services/formatadores";
import type { Artista } from "../../types/artista";
import type { Genero } from "../../types/genero";
import type { DadosMusica, MusicaCompleta } from "../../types/musica";
import "./Admin.css";
import { enviarAudio, enviarCapa } from "../../api/upload";

const TAMANHO_PAGINA = 6;

function MusicasAdmin() {
  const [musicas, setMusicas] = useState<MusicaCompleta[]>([]);
  const [artistas, setArtistas] = useState<Artista[]>([]);
  const [generos, setGeneros] = useState<Genero[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  const [emEdicao, setEmEdicao] = useState<MusicaCompleta | null>(null);
  const [titulo, setTitulo] = useState("");
  const [idArtista, setIdArtista] = useState(0);
  const [idGenero, setIdGenero] = useState(0);
  const [duracao, setDuracao] = useState("");
  const [capaUrl, setCapaUrl] = useState("");
  const [urlAudio, setUrlAudio] = useState("");
  const [dataLancamento, setDataLancamento] = useState("");
  const [descricao, setDescricao] = useState("");
  const [salvando, setSalvando] = useState(false);

  const [busca, setBusca] = useState("");
  const [filtroArtista, setFiltroArtista] = useState(0);
  const [filtroGenero, setFiltroGenero] = useState(0);
  const [pagina, setPagina] = useState(1);

  const [arquivoAudio, setArquivoAudio] = useState<File | null>(null);
  const [enviandoAudio, setEnviandoAudio] = useState(false);

  const [arquivoCapa, setArquivoCapa] = useState<File | null>(null);
  const [enviandoCapa, setEnviandoCapa] = useState(false);

  async function carregar() {
    try {
      const [catalogo, listaArtistas, listaGeneros] = await Promise.all([
        carregarCatalogo(),
        listarArtistas(),
        listarGeneros(),
      ]);

      setMusicas(catalogo);
      setArtistas(listaArtistas);
      setGeneros(listaGeneros);
    } catch (erro) {
      console.error("Erro ao carregar músicas:", erro);
      setErro(
        "Não foi possível carregar os dados. Verifique se a API está em execução.",
      );
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    async function inicial() {
      await carregar();
    }

    inicial();
  }, []);

  function limpar() {
    setEmEdicao(null);
    setTitulo("");
    setIdArtista(0);
    setIdGenero(0);
    setDuracao("");
    setCapaUrl("");
    setUrlAudio("");
    setDataLancamento("");
    setDescricao("");
    setArquivoCapa(null);
  }

  function iniciarEdicao(musica: MusicaCompleta) {
    setEmEdicao(musica);
    setTitulo(musica.nome);
    setIdArtista(musica.idArtista);
    setIdGenero(musica.generos[0]?.idGenero ?? 0);
    setDuracao(formatarDuracao(musica.duracao));
    setCapaUrl(musica.capaUrl ?? "");
    setArquivoCapa(null);
    setUrlAudio(musica.urlAudio ?? "");
    setDataLancamento(musica.dataLancamento?.substring(0, 10) ?? "");
    setDescricao(musica.descricao ?? "");
    setErro("");
    setSucesso("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function salvar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    setErro("");
    setSucesso("");

    const segundos = converterDuracao(duracao);

    if (segundos === null) {
      setErro("Informe a duração no formato mm:ss (ex.: 03:45).");
      return;
    }

    if (!titulo.trim()) {
      setErro("Informe o título da música.");
      return;
    }

    if (idArtista === 0) {
      setErro("Selecione um artista.");
      return;
    }

    setSalvando(true);

    let audioFinal = urlAudio.trim();
    let capaFinal = capaUrl.trim();

    try {
      if (arquivoAudio) {
        setEnviandoAudio(true);

        audioFinal = await enviarAudio(arquivoAudio);
        setUrlAudio(audioFinal);
      }

      if (arquivoCapa) {
        setEnviandoCapa(true);

        capaFinal = await enviarCapa(arquivoCapa);
        setCapaUrl(capaFinal);
      }
    } catch (erro) {
      if (axios.isAxiosError(erro)) {
        console.error("Status:", erro.response?.status);
        console.error("Resposta da API:", erro.response?.data);
      } else {
        console.error(erro);
      }

      setErro("Erro ao enviar áudio ou capa.");
      setSalvando(false);
      setEnviandoAudio(false);
      setEnviandoCapa(false);
      return;
    } finally {
      setEnviandoAudio(false);
      setEnviandoCapa(false);
    }

    const dados: DadosMusica = {
      idArtista,
      idAlbum: emEdicao?.idAlbum ?? null,
      nome: titulo.trim(),
      descricao: descricao.trim() || null,
      duracao: segundos,
      urlAudio: audioFinal || null,
      capaUrl: capaFinal || null,
      dataLancamento: dataLancamento ? `${dataLancamento}T00:00:00` : null,
    };

    console.log("Dados enviados para API:", dados);

    try {
      if (emEdicao === null) {
        const nova = await cadastrarMusica(dados);

        if (idGenero > 0) {
          await adicionarGeneroNaMusica(nova.idMusica, idGenero);
        }
      } else {
        await editarMusica(emEdicao.idMusica, dados);

        for (const genero of emEdicao.generos) {
          if (genero.idGenero !== idGenero) {
            await removerGeneroDaMusica(emEdicao.idMusica, genero.idGenero);
          }
        }

        if (
          idGenero > 0 &&
          !emEdicao.generos.some((g) => g.idGenero === idGenero)
        ) {
          await adicionarGeneroNaMusica(emEdicao.idMusica, idGenero);
        }
      }

      setSucesso(
        emEdicao === null
          ? "Música cadastrada com sucesso!"
          : "Música atualizada com sucesso!",
      );

      limpar();
      await carregar();
    } catch (erro: unknown) {
      console.error("Erro ao salvar música:", erro);

      if (axios.isAxiosError(erro)) {
        const resposta = erro.response?.data;

        console.error("Status HTTP:", erro.response?.status);
        console.error("Resposta da API:", resposta);

        if (resposta?.errors) {
          console.error(
            "Detalhes da validação:",
            JSON.stringify(resposta.errors, null, 2),
          );

          const mensagens = Object.entries(resposta.errors).map(
            ([campo, erros]) => {
              const lista = Array.isArray(erros)
                ? erros.join(", ")
                : String(erros);

              return `${campo}: ${lista}`;
            },
          );

          setErro(mensagens.join(" | "));
        } else if (resposta?.title) {
          setErro(resposta.title);
        } else if (typeof resposta === "string") {
          setErro(resposta);
        } else {
          setErro(
            "A API rejeitou os dados. Verifique o console (F12) para mais detalhes.",
          );
        }
      } else {
        setErro(mensagemDeErro(erro, "Não foi possível salvar a música."));
      }
    } finally {
      setSalvando(false);
    }
  }

  async function remover(musica: MusicaCompleta) {
    if (!window.confirm(`Remover a música "${musica.nome}"?`)) {
      return;
    }

    setErro("");
    setSucesso("");

    try {
      for (const genero of musica.generos) {
        await removerGeneroDaMusica(musica.idMusica, genero.idGenero);
      }

      await excluirMusica(musica.idMusica);

      setSucesso("Música removida.");
      await carregar();
    } catch (erro) {
      console.error("Erro ao remover música:", erro);
      setErro(
        "Não foi possível remover. A música pode estar em favoritos, playlists ou avaliações.",
      );
    }
  }

  const filtradas = musicas.filter((musica) => {
    const texto = busca.toLowerCase();

    return (
      (!texto ||
        musica.nome.toLowerCase().includes(texto) ||
        musica.artista.toLowerCase().includes(texto)) &&
      (filtroArtista === 0 || musica.idArtista === filtroArtista) &&
      (filtroGenero === 0 ||
        musica.generos.some((g) => g.idGenero === filtroGenero))
    );
  });

  const visiveis = filtradas.slice(
    (pagina - 1) * TAMANHO_PAGINA,
    pagina * TAMANHO_PAGINA,
  );

  return (
    <>
      <div className="titulo-pagina">
        <h1>Músicas</h1>
        <p>Cadastre, edite ou remova músicas do sistema.</p>
      </div>

      {erro && <p className="alerta erro">{erro}</p>}
      {sucesso && <p className="alerta sucesso">{sucesso}</p>}

      <form className="cartao" onSubmit={salvar}>
        <h2>{emEdicao === null ? "Cadastrar" : "Editar"} Música</h2>

        <div className="form-musica">
          <div className="grade-form">
            <div className="campo-form">
              <label htmlFor="titulo">Título</label>
              <input
                id="titulo"
                required
                maxLength={100}
                placeholder="Digite o título da música..."
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
              />

              <div className="campo-form">
                <label htmlFor="arquivoCapa">Capa da música</label>

                <input
                  id="arquivoCapa"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setArquivoCapa(e.target.files?.[0] ?? null)}
                />

                {arquivoCapa && (
                  <small>Imagem selecionada: {arquivoCapa.name}</small>
                )}
              </div>
            </div>

            <div className="campo-form">
              <label htmlFor="categoria">Categoria</label>
              <select
                id="categoria"
                value={idGenero}
                onChange={(e) => setIdGenero(Number(e.target.value))}
              >
                <option value={0}>Selecione uma categoria</option>
                {generos.map((g) => (
                  <option key={g.idGenero} value={g.idGenero}>
                    {g.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="campo-form">
              <label htmlFor="artista">Artista</label>
              <select
                id="artista"
                value={idArtista}
                onChange={(e) => setIdArtista(Number(e.target.value))}
              >
                <option value={0}>Selecione um artista</option>
                {artistas.map((a) => (
                  <option key={a.idArtista} value={a.idArtista}>
                    {a.nome}
                  </option>
                ))}
              </select>

              {artistas.length === 0 && !carregando && (
                <small>
                  Nenhum artista ainda.{" "}
                  <Link to="/admin/artistas">Cadastre um artista</Link>{" "}
                  primeiro.
                </small>
              )}
            </div>

            <div className="campo-form">
              <label htmlFor="duracao">Duração (mm:ss)</label>
              <input
                id="duracao"
                required
                placeholder="Ex.: 03:45"
                value={duracao}
                onChange={(e) => setDuracao(e.target.value)}
              />
            </div>

            <div className="campo-form">
              <label htmlFor="arquivoAudio">Arquivo de áudio (MP3)</label>

              <input
                id="arquivoAudio"
                type="file"
                accept="audio/*,.mp3,.wav,.ogg,.m4a"
                onChange={(e) => setArquivoAudio(e.target.files?.[0] ?? null)}
              />

              {arquivoAudio && (
                <small>Arquivo selecionado: {arquivoAudio.name}</small>
              )}
            </div>

            <div className="campo-form">
              <label htmlFor="audio">URL do áudio (opcional)</label>
              <input
                id="audio"
                type="url"
                maxLength={255}
                placeholder="https://.../musica.mp3"
                value={urlAudio}
                onChange={(e) => setUrlAudio(e.target.value)}
              />
            </div>

            <div className="campo-form">
              <label htmlFor="data">Data de lançamento</label>
              <input
                id="data"
                type="date"
                value={dataLancamento}
                onChange={(e) => setDataLancamento(e.target.value)}
              />
            </div>

            <div className="campo-form largo">
              <label htmlFor="descricao">Descrição (opcional)</label>
              <textarea
                id="descricao"
                placeholder="Digite uma descrição..."
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
              />
            </div>
          </div>
              <div className="lateral">
    <div className="pre-visualizacao-capa">
        {arquivoCapa ? (
            <img
                src={URL.createObjectURL(arquivoCapa)}
                alt="Pré-visualização da nova capa"
            />
        ) : capaUrl ? (
            <img
                src={capaUrl}
                alt="Pré-visualização da capa"
            />
        ) : (
            <i className="fa-solid fa-music"></i>
        )}
    </div>
</div>
          
        </div>

        <div className="acoes-form">
          <button type="button" className="botao-contorno" onClick={limpar}>
            <i className="fa-solid fa-rotate"></i>
            Limpar
          </button>

          <button
    type="submit"
    disabled={salvando || enviandoAudio || enviandoCapa}
>
    {enviandoAudio
        ? "Enviando áudio..."
        : enviandoCapa
        ? "Enviando capa..."
        : salvando
        ? "Salvando música..."
        : "Salvar música"}
</button>
        </div>
      </form>

      <div className="cartao">
        <h2>Músicas Cadastradas</h2>

        <div className="barra-filtros">
          <div className="campo-pesquisa">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input
              placeholder="Buscar músicas..."
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value);
                setPagina(1);
              }}
            />
          </div>

          <select
            value={filtroArtista}
            onChange={(e) => {
              setFiltroArtista(Number(e.target.value));
              setPagina(1);
            }}
          >
            <option value={0}>Todos os artistas</option>
            {artistas.map((a) => (
              <option key={a.idArtista} value={a.idArtista}>
                {a.nome}
              </option>
            ))}
          </select>

          <select
            value={filtroGenero}
            onChange={(e) => {
              setFiltroGenero(Number(e.target.value));
              setPagina(1);
            }}
          >
            <option value={0}>Todas as categorias</option>
            {generos.map((g) => (
              <option key={g.idGenero} value={g.idGenero}>
                {g.nome}
              </option>
            ))}
          </select>
        </div>

        {carregando && <p className="vazio">Carregando...</p>}

        {!carregando && filtradas.length === 0 && (
          <p className="vazio">Nenhuma música encontrada.</p>
        )}

        {visiveis.length > 0 && (
          <div className="tabela-rolagem">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Capa</th>
                  <th>Título</th>
                  <th>Artista</th>
                  <th>Categoria</th>
                  <th>Duração</th>
                  <th>Ações</th>
                </tr>
              </thead>

              <tbody>
                {visiveis.map((musica) => (
                  <tr key={musica.idMusica}>
                    <td>
                      <div className="capa-mini">
                        {musica.capaUrl ? (
                          <img src={musica.capaUrl} alt="" />
                        ) : (
                          <i className="fa-solid fa-music"></i>
                        )}
                      </div>
                    </td>

                    <td>{musica.nome}</td>

                    <td className="suave">{musica.artista}</td>

                    <td className="suave">
                      {musica.generos.map((g) => g.nome).join(", ") || "—"}
                    </td>

                    <td className="suave">{formatarDuracao(musica.duracao)}</td>

                    <td>
                      <div className="acoes">
                        <button
                          type="button"
                          className="botao-tabela"
                          title="Editar"
                          onClick={() => iniciarEdicao(musica)}
                        >
                          <i className="fa-regular fa-pen-to-square"></i>
                        </button>

                        <button
                          type="button"
                          className="botao-tabela perigo"
                          title="Remover"
                          onClick={() => remover(musica)}
                        >
                          <i className="fa-regular fa-trash-can"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Paginacao
          total={filtradas.length}
          pagina={pagina}
          tamanho={TAMANHO_PAGINA}
          aoMudar={setPagina}
          rotulo="músicas"
        />
      </div>
    </>
  );
}

export default MusicasAdmin;
