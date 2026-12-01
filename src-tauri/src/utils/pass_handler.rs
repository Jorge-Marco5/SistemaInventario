use argon2::{
    Argon2,
    password_hash::{PasswordHash, PasswordHasher, PasswordVerifier, SaltString, rand_core::OsRng},
};

// Genera un hash en formato PHC ($argon2id$v=19$...) listo para guardar en tu BD
pub async fn hash_password(password: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let salt = SaltString::generate(&mut OsRng);
        let argon2 = Argon2::default(); // Usa Argon2id por defecto

        argon2
            .hash_password(password.as_bytes(), &salt)
            .map(|hash| hash.to_string())
            .map_err(|e| format!("Error al generar hash: {}", e))
    })
    .await
    .map_err(|e| format!("Error de ejecución: {}", e))?
}

// Verifica la contraseña ingresada contra el hash almacenado en la BD
pub async fn verify_password(password: String, stored_hash: String) -> Result<bool, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let parsed_hash = PasswordHash::new(&stored_hash)
            .map_err(|e| format!("Hash almacenado inválido: {}", e))?;

        Ok(Argon2::default()
            .verify_password(password.as_bytes(), &parsed_hash)
            .is_ok())
    })
    .await
    .map_err(|e| format!("Error de ejecución: {}", e))?
}
