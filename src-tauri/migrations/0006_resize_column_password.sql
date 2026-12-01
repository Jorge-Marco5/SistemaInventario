--Crear nueva tabla 'users' para registro de usuarios
CREATE TABLE new_users(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(50) NOT NULL,
    lastname VARCHAR(50) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    is_admin INTEGER NOT NULL DEFAULT 0,
    is_deleted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

--Eliminar columna username de la  tabla de usuarios
DROP TABLE users;

--Renombrar la nueva tabla a 'users'
ALTER TABLE new_users RENAME TO users;