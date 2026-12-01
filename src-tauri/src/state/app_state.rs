use std::sync::RwLock;

use serde::Serialize;
use sqlx::SqlitePool;

use crate::models::user::User;

#[derive(Debug, Clone, Serialize)]
pub struct SessionUser {
    pub id: i64,
    pub name: String,
    pub lastname: String,
    pub email: String,
    pub is_admin: bool,
}

impl From<User> for SessionUser {
    fn from(user: User) -> Self {
        Self {
            id: user.id,
            name: user.name,
            lastname: user.lastname,
            email: user.email,
            is_admin: user.is_admin != 0,
        }
    }
}

pub struct AppState {
    pub db: SqlitePool,
    pub current_user: RwLock<Option<SessionUser>>,
}

impl AppState {
    pub fn new(db: SqlitePool) -> Self {
        Self {
            db,
            current_user: RwLock::new(None),
        }
    }

    pub fn set_session(&self, user: SessionUser) -> Result<(), String> {
        let mut guard = self
            .current_user
            .write()
            .map_err(|_| "Error al guardar la sesión en memoria".to_string())?;
        *guard = Some(user);
        Ok(())
    }

    pub fn clear_session(&self) -> Result<(), String> {
        let mut guard = self
            .current_user
            .write()
            .map_err(|_| "Error al cerrar la sesión en memoria".to_string())?;
        *guard = None;
        Ok(())
    }

    pub fn get_session(&self) -> Result<Option<SessionUser>, String> {
        let guard = self
            .current_user
            .read()
            .map_err(|_| "Error al leer la sesión en memoria".to_string())?;
        Ok(guard.clone())
    }

    #[allow(dead_code)]
    pub fn require_auth(&self) -> Result<SessionUser, String> {
        self.get_session()?
            .ok_or_else(|| "No hay una sesión activa".to_string())
    }

    #[allow(dead_code)]
    pub fn require_admin(&self) -> Result<SessionUser, String> {
        let user = self.require_auth()?;
        if !user.is_admin {
            return Err("No tienes permisos de administrador".to_string());
        }
        Ok(user)
    }
}
