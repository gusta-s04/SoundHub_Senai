CREATE DATABASE CatalogoMusicasDB;
GO


USE CatalogoMusicasDB;
GO


-- TABELA USUARIO
CREATE TABLE Usuario (
    IdUsuario   INT IDENTITY(1,1) PRIMARY KEY,
    Nome        VARCHAR(100) NOT NULL,
    Email       VARCHAR(50)  NOT NULL UNIQUE,
    Senha       VARCHAR(255) NOT NULL,
    TipoUsuario VARCHAR(20)  NOT NULL
        CHECK (TipoUsuario IN ('Admin', 'Usuario')),
    Ativo       BIT NOT NULL DEFAULT 1
);
GO


-- TABELA ARTISTA
CREATE TABLE Artista (
    IdArtista INT IDENTITY(1,1) PRIMARY KEY,
    Nome      VARCHAR(100) NOT NULL,
    Descricao VARCHAR(MAX)
);
GO


-- TABELA ALBUM
CREATE TABLE Album (
    IdAlbum        INT IDENTITY(1,1) PRIMARY KEY,
    IdArtista      INT NOT NULL,
    Nome           VARCHAR(100) NOT NULL,
    Descricao      VARCHAR(MAX),
    CapaUrl        VARCHAR(255),
    DataLancamento DATE,

    CONSTRAINT FK_AlbumArtista
        FOREIGN KEY (IdArtista) REFERENCES Artista(IdArtista)
);
GO


-- TABELA GENERO
CREATE TABLE Genero (
    IdGenero  INT IDENTITY(1,1) PRIMARY KEY,
    Nome      VARCHAR(50) NOT NULL UNIQUE,
    Descricao VARCHAR(MAX)
);
GO


-- TABELA MUSICA
CREATE TABLE Musica (
    IdMusica       INT IDENTITY(1,1) PRIMARY KEY,
    IdArtista      INT NOT NULL,
    IdAlbum        INT NULL,
    Nome           VARCHAR(100) NOT NULL,
    Descricao      VARCHAR(MAX),
    Duracao        INT NOT NULL
        CHECK (Duracao > 0),
    URLAudio       VARCHAR(255),
    CapaUrl        VARCHAR(255),
    DataLancamento DATE,

    CONSTRAINT FK_MusicaArtista
        FOREIGN KEY (IdArtista) REFERENCES Artista(IdArtista),
    CONSTRAINT FK_MusicaAlbum
        FOREIGN KEY (IdAlbum) REFERENCES Album(IdAlbum)
);
GO


-- TABELA MUSICAGENERO
CREATE TABLE MusicaGenero (
    IdMusica INT NOT NULL,
    IdGenero INT NOT NULL,

    CONSTRAINT PK_MusicaGenero PRIMARY KEY (IdMusica, IdGenero),
    CONSTRAINT FK_MusicaMusicaGenero
        FOREIGN KEY (IdMusica) REFERENCES Musica(IdMusica),
    CONSTRAINT FK_GeneroMusicaGenero
        FOREIGN KEY (IdGenero) REFERENCES Genero(IdGenero)
);
GO


-- TABELA PLAYLIST
CREATE TABLE Playlist (
    IdPlaylist  INT IDENTITY(1,1) PRIMARY KEY,
    IdUsuario   INT NOT NULL,
    Nome        VARCHAR(100) NOT NULL,
    Descricao   VARCHAR(MAX),
    Privada     BIT NOT NULL DEFAULT 1,
    DataCriacao DATETIME NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_PlaylistUsuario
        FOREIGN KEY (IdUsuario) REFERENCES Usuario(IdUsuario)
);
GO


-- TABELA PLAYLISTMUSICA
CREATE TABLE PlaylistMusica (
    IdPlaylist INT NOT NULL,
    IdMusica   INT NOT NULL,
    DataAdicao DATETIME NOT NULL DEFAULT GETDATE(),

    CONSTRAINT PK_PlaylistMusica PRIMARY KEY (IdPlaylist, IdMusica),
    CONSTRAINT FK_PlaylistPlaylistMusica
        FOREIGN KEY (IdPlaylist) REFERENCES Playlist(IdPlaylist),
    CONSTRAINT FK_MusicaPlaylistMusica
        FOREIGN KEY (IdMusica) REFERENCES Musica(IdMusica)
);
GO


-- TABELA FAVORITOS
CREATE TABLE Favoritos (
    IdUsuario    INT NOT NULL,
    IdMusica     INT NOT NULL,
    DataFavorito DATETIME NOT NULL DEFAULT GETDATE(),

    CONSTRAINT PK_Favoritos PRIMARY KEY (IdUsuario, IdMusica),
    CONSTRAINT FK_UsuarioFavoritos
        FOREIGN KEY (IdUsuario) REFERENCES Usuario(IdUsuario),
    CONSTRAINT FK_MusicaFavoritos
        FOREIGN KEY (IdMusica) REFERENCES Musica(IdMusica)
);
GO


-- TABELA AVALIACAO
CREATE TABLE Avaliacao (
    IdAvaliacao   INT IDENTITY(1,1) PRIMARY KEY,
    IdMusica      INT NOT NULL,
    IdUsuario     INT NOT NULL,
    Nota          INT NOT NULL
        CHECK (Nota BETWEEN 1 AND 5),
    DataAvaliacao DATETIME NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_AvaliacaoMusica
        FOREIGN KEY (IdMusica) REFERENCES Musica(IdMusica),
    CONSTRAINT FK_AvaliacaoUsuario
        FOREIGN KEY (IdUsuario) REFERENCES Usuario(IdUsuario),
    CONSTRAINT UQ_AvaliacaoUsuarioMusica UNIQUE (IdUsuario, IdMusica)
);
GO


-- TABELA COMENTARIO
CREATE TABLE Comentario (
    IdComentario   INT IDENTITY(1,1) PRIMARY KEY,
    IdMusica       INT NOT NULL,
    IdUsuario      INT NOT NULL,
    Mensagem       VARCHAR(MAX) NOT NULL,
    DataComentario DATETIME NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_ComentarioMusica
        FOREIGN KEY (IdMusica) REFERENCES Musica(IdMusica),
    CONSTRAINT FK_ComentarioUsuario
        FOREIGN KEY (IdUsuario) REFERENCES Usuario(IdUsuario)
);
GO


-- TRIGGER: Exclusao de Usuario - SOFT DELETE
CREATE TRIGGER TR_UsuarioSoftDelete
ON Usuario
INSTEAD OF DELETE
AS
BEGIN
    UPDATE Usuario
    SET Ativo = 0
    WHERE IdUsuario IN (SELECT IdUsuario FROM deleted);
END;
GO


-- DADOS INICIAIS: USUARIO ADMINISTRADOR
INSERT INTO Usuario (Nome, Email, Senha, TipoUsuario)
VALUES (
    'Administrador',
    'admin@catalogomusicas.com',
    CONVERT(VARCHAR(255), HASHBYTES('SHA2_256', 'admin123'), 2),
    'Admin'
);
GO


-- DADOS INICIAIS: GENEROS MUSICAIS
INSERT INTO Genero (Nome, Descricao)
VALUES
    ('Pagode', 'Musicas do genero pagode.'),
    ('Samba', 'Musicas do genero samba.'),
    ('Funk', 'Musicas do genero funk.'),
    ('Trap', 'Musicas do genero trap.'),
    ('Pop', 'Musicas do genero pop.'),
    ('Rock', 'Musicas do genero rock.'),
    ('Hip-Hop', 'Musicas do genero hip-hop.'),
    ('R&B', 'Musicas do genero rhythm and blues.');
GO


-- CONSULTAS
SELECT * FROM Usuario;
SELECT * FROM Artista;
SELECT * FROM Album;
SELECT * FROM Musica;
SELECT * FROM Genero;
SELECT * FROM MusicaGenero;
SELECT * FROM Playlist;
SELECT * FROM PlaylistMusica;
SELECT * FROM Favoritos;
SELECT * FROM Avaliacao;
SELECT * FROM Comentario;
GO


-- CONSULTA: MUSICAS COM ARTISTA, ALBUM E GENERO
SELECT
    M.Nome AS Musica,
    A.Nome AS Artista,
    AL.Nome AS Album,
    G.Nome AS Genero,
    M.Duracao,
    M.DataLancamento
FROM Musica M
JOIN Artista A ON A.IdArtista = M.IdArtista
LEFT JOIN Album AL ON AL.IdAlbum = M.IdAlbum
JOIN MusicaGenero MG ON MG.IdMusica = M.IdMusica
JOIN Genero G ON G.IdGenero = MG.IdGenero
ORDER BY M.Nome;
GO


-- CONSULTA: PLAYLISTS E SUAS MUSICAS
SELECT
    P.Nome AS Playlist,
    U.Nome AS CriadaPor,
    M.Nome AS Musica,
    PM.DataAdicao
FROM Playlist P
JOIN Usuario U ON U.IdUsuario = P.IdUsuario
JOIN PlaylistMusica PM ON PM.IdPlaylist = P.IdPlaylist
JOIN Musica M ON M.IdMusica = PM.IdMusica
ORDER BY P.Nome, M.Nome;
GO


UPDATE Usuario
SET TipoUsuario = 'Admin'
WHERE Email = 'gusta@email.com';