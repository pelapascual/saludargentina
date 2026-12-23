-- Etapa 1: usuarios y directorio. MySQL 5.7+/MariaDB 10.3+, utf8mb4.
CREATE TABLE IF NOT EXISTS usuarios (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  pass_hash VARCHAR(255) NOT NULL,
  rol ENUM('paciente','profesional','institucion','comercio','superadmin') NOT NULL DEFAULT 'paciente',
  creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sesiones (
  token_hash CHAR(64) PRIMARY KEY,
  usuario_id INT UNSIGNED NULL,
  rol VARCHAR(20) NOT NULL,
  expira DATETIME NOT NULL,
  INDEX (usuario_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS entidades (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NULL,
  tipo ENUM('profesional','centro','comerciante','servicio') NOT NULL,
  subtipo VARCHAR(30) NULL,
  nombre VARCHAR(190) NOT NULL,
  categoria VARCHAR(190) NULL,
  matricula VARCHAR(60) NULL,
  telefono VARCHAR(60) NULL,
  direccion VARCHAR(255) NULL,
  zona VARCHAR(120) NULL,
  provincia VARCHAR(60) NULL,
  lat DECIMAL(10,7) NULL,
  lng DECIMAL(10,7) NULL,
  plan VARCHAR(20) NOT NULL DEFAULT 'Básico',
  verificado TINYINT(1) NOT NULL DEFAULT 0,
  datos JSON NULL,
  creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (tipo), INDEX (zona), INDEX (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS farmacias (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(190) NOT NULL,
  direccion VARCHAR(255) NULL,
  zona VARCHAR(120) NULL,
  telefono VARCHAR(60) NULL,
  horario VARCHAR(120) NULL,
  de_turno TINYINT(1) NOT NULL DEFAULT 0,
  lat DECIMAL(10,7) NULL,
  lng DECIMAL(10,7) NULL,
  datos JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS especialidades (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL UNIQUE,
  rubro VARCHAR(120) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS productos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  comercio_id INT UNSIGNED NULL,
  sku VARCHAR(60) NULL,
  nombre VARCHAR(190) NOT NULL,
  categoria VARCHAR(120) NULL,
  precio DECIMAL(12,2) NOT NULL DEFAULT 0,
  stock INT NOT NULL DEFAULT 0,
  estado VARCHAR(20) NOT NULL DEFAULT 'activo',
  datos JSON NULL,
  INDEX (comercio_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Pedidos para administrar una ficha (dueños, profesionales o encargados)
CREATE TABLE IF NOT EXISTS reclamos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  entidad_id INT UNSIGNED NOT NULL,
  ficha VARCHAR(20) NOT NULL,
  nombre VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  telefono VARCHAR(60) NULL,
  rol VARCHAR(60) NULL,
  mensaje TEXT NULL,
  estado ENUM('pendiente','aprobado','rechazado') NOT NULL DEFAULT 'pendiente',
  creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (entidad_id), INDEX (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Quién puede editar cada ficha: se agrega al aprobar un pedido para administrar
CREATE TABLE IF NOT EXISTS accesos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  entidad_id INT UNSIGNED NOT NULL,
  email VARCHAR(190) NOT NULL,
  creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY (entidad_id, email), INDEX (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS anuncios (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  espacio VARCHAR(40) NOT NULL,
  anunciante VARCHAR(190) NOT NULL,
  titulo VARCHAR(190) NULL,
  link VARCHAR(300) NULL,
  imagen VARCHAR(200) NOT NULL,
  desde DATE NULL,
  hasta DATE NULL,
  zonas VARCHAR(500) NULL,
  estado ENUM('activa','pausada','borrador') NOT NULL DEFAULT 'activa',
  impresiones INT UNSIGNED NOT NULL DEFAULT 0,
  clics INT UNSIGNED NOT NULL DEFAULT 0,
  creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX (espacio, estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS popups (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(120) NOT NULL,
  texto VARCHAR(600) NULL,
  imagen VARCHAR(200) NULL,
  boton VARCHAR(40) NULL,
  link VARCHAR(300) NULL,
  secciones VARCHAR(300) NULL,
  demora TINYINT UNSIGNED NOT NULL DEFAULT 3,
  frecuencia ENUM('una','dia','siempre') NOT NULL DEFAULT 'una',
  color VARCHAR(20) NOT NULL DEFAULT 'noche',
  desde DATE NULL,
  hasta DATE NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  vistas INT UNSIGNED NOT NULL DEFAULT 0,
  clics INT UNSIGNED NOT NULL DEFAULT 0,
  creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Avisos push de remedios: solo la dirección de aviso del navegador y los horarios. Nada del remedio ni de la persona.
CREATE TABLE IF NOT EXISTS push_subs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  endpoint_hash CHAR(64) NOT NULL UNIQUE,
  endpoint VARCHAR(800) NOT NULL,
  horarios VARCHAR(4000) NOT NULL DEFAULT '[]',
  tz VARCHAR(40) NOT NULL DEFAULT 'America/Argentina/Buenos_Aires',
  enviados VARCHAR(2000) NOT NULL DEFAULT '[]',
  actualizado TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS push_claves (
  id TINYINT UNSIGNED PRIMARY KEY,
  privada TEXT NOT NULL,
  publica VARCHAR(120) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Categorías y subcategorías que se suman desde el superadmin (además de las que vienen en el código)
CREATE TABLE IF NOT EXISTS categorias (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tipo VARCHAR(20) NOT NULL,
  cat VARCHAR(120) NOT NULL,
  sub VARCHAR(120) NOT NULL DEFAULT '',
  UNIQUE KEY tipo_cat_sub (tipo, cat, sub)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Reseñas: una por persona y ficha. El puntaje cuenta al toque; el texto se ve cuando se aprueba.
CREATE TABLE IF NOT EXISTS resenas (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  ficha VARCHAR(20) NOT NULL,
  usuario_id INT UNSIGNED NOT NULL,
  puntaje TINYINT NOT NULL,
  texto TEXT NULL,
  estado ENUM('pendiente','aprobada','oculta') NOT NULL DEFAULT 'pendiente',
  respuesta TEXT NULL,
  creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY ficha_usuario (ficha, usuario_id),
  INDEX (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Altas de profesionales mandadas desde /sumate/: no se ven en el sitio hasta que el superadmin las aprueba
CREATE TABLE IF NOT EXISTS altas (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL UNIQUE,
  nombre VARCHAR(190) NOT NULL,
  matricula VARCHAR(60) NOT NULL,
  datos JSON NOT NULL,
  estado ENUM('pendiente','aprobada','rechazada') NOT NULL DEFAULT 'pendiente',
  motivo VARCHAR(500) NULL,
  revision INT UNSIGNED NOT NULL DEFAULT 1,
  entidad_id INT UNSIGNED NULL,
  creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
