use tauri::State;

use crate::{
    models::user::{CreateUser, PaginatedUsers, UpdatePassUser, UpdateUser, User, UserQueryParams},
    services::user_service::UserService,
    state::AppState,
};

#[tauri::command]
pub async fn get_users(
    state: State<'_, AppState>,
    params: UserQueryParams,
) -> Result<PaginatedUsers, String> {
    UserService::find_all(&state.db, params).await
}

#[tauri::command]
pub async fn get_user(state: State<'_, AppState>, id: i64) -> Result<User, String> {
    UserService::find_one(&state.db, id).await
}

#[tauri::command]
pub async fn create_user(state: State<'_, AppState>, data: CreateUser) -> Result<User, String> {
    UserService::create(&state.db, data).await
}

#[tauri::command]
pub async fn update_user(
    state: State<'_, AppState>,
    id: i64,
    data: UpdateUser,
) -> Result<User, String> {
    UserService::update(&state.db, id, data).await
}

#[tauri::command]
pub async fn update_password_user(
    state: State<'_, AppState>,
    id: i64,
    data: UpdatePassUser,
) -> Result<User, String> {
    UserService::updatePassword(&state.db, id, data).await
}

#[tauri::command]
pub async fn delete_user(state: State<'_, AppState>, id: i64) -> Result<(), String> {
    UserService::delete(&state.db, id).await
}
