use sqlx::SqlitePool;

use crate::{
    models::user::{
        ChangePassUser, CreateUser, LoginUser, PaginatedUsers, UpdatePassUser, UpdateUser, User,
        UserQueryParams,
    },
    repositories::user_repository::UserRepository,
    utils::pass_handler::{hash_password, verify_password},
};

pub struct UserService;

impl UserService {
    pub async fn find_all(
        pool: &SqlitePool,
        params: UserQueryParams,
    ) -> Result<PaginatedUsers, String> {
        let limit = params.limit.unwrap_or(10).clamp(1, 100);

        let current_page = params.current_page.unwrap_or(1).max(1);

        let q = params.q.unwrap_or_default().trim().to_string();

        UserRepository::find_all(pool, &q, limit, current_page)
            .await
            .map_err(|error| error.to_string())
    }

    pub async fn find_one(pool: &SqlitePool, id: i64) -> Result<User, String> {
        if id <= 0 {
            return Err("El ID del usuario no es válido".to_string());
        }

        UserRepository::find_one(pool, id)
            .await
            .map_err(|error| match error {
                sqlx::Error::RowNotFound => "Usuario no encontrado".to_string(),
                _ => error.to_string(),
            })
    }

    pub async fn create(pool: &SqlitePool, mut data: CreateUser) -> Result<User, String> {
        data.name = data.name.trim().to_string();
        data.lastname = data.lastname.trim().to_string();
        data.email = data.email.trim().to_lowercase();

        if data.name.is_empty() {
            return Err("El nombre del usuario no puede estar vacío".to_string());
        }
        if data.lastname.is_empty() {
            return Err("El apellido del usuario no puede estar vacío".to_string());
        }
        if data.email.is_empty() {
            return Err("El correo electrónico no puede estar vacío".to_string());
        }
        if data.password.trim().is_empty() {
            return Err("La contraseña no puede estar vacía".to_string());
        }

        match UserRepository::find_by_email(pool, &data.email).await {
            Ok(_) => {
                return Err("Ya existe otro usuario con el mismo correo electronico".to_string());
            }
            Err(sqlx::Error::RowNotFound) => {}
            Err(error) => {
                return Err(format!(
                    "Error al verificar el correo electronico: {}",
                    error
                ));
            }
        }

        // Hash de la contraseña
        let hashed_password = hash_password(data.password.clone())
            .await
            .map_err(|error| format!("Error al hashear la contraseña: {}", error))?;

        data.password = hashed_password;

        UserRepository::create(pool, data)
            .await
            .map_err(|error| error.to_string())
    }

    pub async fn update(pool: &SqlitePool, id: i64, mut data: UpdateUser) -> Result<User, String> {
        if id <= 0 {
            return Err("El ID del usuario no es válido".to_string());
        }

        data.name = data.name.trim().to_string();
        data.lastname = data.lastname.trim().to_string();
        data.email = data.email.trim().to_lowercase();
        data.is_admin = data.is_admin.max(0);

        if data.name.is_empty() {
            return Err("El nombre del usuario no puede estar vacío".to_string());
        }
        if data.lastname.is_empty() {
            return Err("El apellido del usuario no puede estar vacío".to_string());
        }
        if data.email.is_empty() {
            return Err("El correo electrónico no puede estar vacío".to_string());
        }

        match UserRepository::find_by_email(pool, &data.email).await {
            Ok(existing) if existing.id != id => {
                return Err("Ya existe otro usuario con el mismo correo electronico".to_string());
            }
            Ok(_) | Err(sqlx::Error::RowNotFound) => {}
            Err(error) => {
                return Err(format!(
                    "Error al verificar el correo electronico: {}",
                    error
                ));
            }
        }

        UserRepository::update(pool, id, data)
            .await
            .map_err(|error| match error {
                sqlx::Error::RowNotFound => "Usuario no encontrado".to_string(),
                _ => error.to_string(),
            })
    }

    pub async fn login(pool: &SqlitePool, data: LoginUser) -> Result<User, String> {
        let email = data.email.trim().to_lowercase();
        let password = data.password;

        if email.is_empty() || password.trim().is_empty() {
            return Err("Correo electrónico y contraseña no pueden quedar vacíos".to_string());
        }

        let user = UserRepository::find_by_email_auth(pool, &email)
            .await
            .map_err(|error| match error {
                sqlx::Error::RowNotFound => "Credenciales incorrectas".to_string(),
                _ => error.to_string(),
            })?;

        if user.is_active == 0 {
            return Err("Tu cuenta se encuentra desactivada".to_string());
        }

        let stored_hash = user
            .password
            .clone()
            .ok_or_else(|| "Credenciales incorrectas".to_string())?;

        if !verify_password(password, stored_hash)
            .await
            .map_err(|_| "Credenciales incorrectas".to_string())?
        {
            return Err("Credenciales incorrectas".to_string());
        }

        Ok(user)
    }

    pub async fn update_password(
        pool: &SqlitePool,
        id: i64,
        mut data: UpdatePassUser,
    ) -> Result<User, String> {
        if id <= 0 {
            return Err("El ID del usuario no es válido".to_string());
        }

        data.new_password = data.new_password.trim().to_string();
        data.verify_password = data.verify_password.trim().to_string();

        if data.new_password.is_empty() {
            return Err("La nueva contraseña no puede estar vacía".to_string());
        }
        if data.verify_password.is_empty() {
            return Err("La verificación de la contraseña no puede estar vacía".to_string());
        }

        if data.new_password != data.verify_password {
            return Err("La nueva contraseña y la verificación no coinciden".to_string());
        }

        // Hash de la nueva contraseña
        let hashed_password = hash_password(data.new_password.clone())
            .await
            .map_err(|error| format!("Error al hashear la nueva contraseña: {}", error))?;

        UserRepository::update_password(pool, id, hashed_password)
            .await
            .map_err(|error| match error {
                sqlx::Error::RowNotFound => "Usuario no encontrado".to_string(),
                _ => error.to_string(),
            })
    }

    pub async fn change_password(
        pool: &SqlitePool,
        id: i64,
        mut data: ChangePassUser,
    ) -> Result<User, String> {
        if id <= 0 {
            return Err("El ID del usuario no es válido".to_string());
        }
        let password = data.password;
        data.new_password = data.new_password.trim().to_string();
        data.verify_password = data.verify_password.trim().to_string();

        let user =
            UserRepository::find_by_id_auth(pool, id)
                .await
                .map_err(|error| match error {
                    sqlx::Error::RowNotFound => "Credenciales incorrectas".to_string(),
                    _ => error.to_string(),
                })?;

        if data.new_password.is_empty() {
            return Err("La nueva contraseña no puede estar vacía".to_string());
        }
        if data.verify_password.is_empty() {
            return Err("La verificación de la contraseña no puede estar vacía".to_string());
        }

        if data.new_password != data.verify_password {
            return Err("La nueva contraseña y la verificación no coinciden".to_string());
        }

        let stored_hash = user
            .password
            .clone()
            .ok_or_else(|| "Credenciales incorrectas".to_string())?;

        if !verify_password(password, stored_hash)
            .await
            .map_err(|_| "Credenciales incorrectas".to_string())?
        {
            return Err("Credenciales incorrectas".to_string());
        }

        // Hash de la nueva contraseña
        let hashed_password = hash_password(data.new_password.clone())
            .await
            .map_err(|error| format!("Error al hashear la nueva contraseña: {}", error))?;

        UserRepository::update_password(pool, id, hashed_password)
            .await
            .map_err(|error| match error {
                sqlx::Error::RowNotFound => "Usuario no encontrado".to_string(),
                _ => error.to_string(),
            })
    }

    pub async fn delete(pool: &SqlitePool, id: i64) -> Result<(), String> {
        if id <= 0 {
            return Err("El ID del usuario no es válido".to_string());
        }

        let deleted = UserRepository::delete(pool, id)
            .await
            .map_err(|error| error.to_string())?;

        if !deleted {
            return Err("Usuario no encontrado".to_string());
        }

        Ok(())
    }

    pub async fn register_first_admin(
        pool: &SqlitePool,
        mut data: CreateUser,
    ) -> Result<User, String> {
        let exists = UserRepository::user_exists(pool)
            .await
            .map_err(|error| format!("Error al verificar usuarios existentes: {}", error))?;

        if exists > 0 {
            return Err("Ya existe un usuario administrador registrado en el sistema".to_string());
        }

        data.name = data.name.trim().to_string();
        data.lastname = data.lastname.trim().to_string();
        data.email = data.email.trim().to_lowercase();

        if data.name.is_empty() {
            return Err("El nombre del usuario no puede estar vacío".to_string());
        }
        if data.lastname.is_empty() {
            return Err("El apellido del usuario no puede estar vacío".to_string());
        }
        if data.email.is_empty() {
            return Err("El correo electrónico no puede estar vacío".to_string());
        }
        if data.password.trim().is_empty() {
            return Err("La contraseña no puede estar vacía".to_string());
        }

        let hashed_password = hash_password(data.password.clone())
            .await
            .map_err(|error| format!("Error al hashear la contraseña: {}", error))?;

        data.password = hashed_password;

        UserRepository::create_admin(pool, data)
            .await
            .map_err(|error| error.to_string())
    }

    /**
     * IMPLEMENTAR USUARIOS SI EXISTEN
     */
    pub async fn user_exists(pool: &SqlitePool) -> Result<i64, i64> {
        let res = UserRepository::user_exists(pool).await.map_err(|_| 0)?;
        Ok(res)
    }
}
