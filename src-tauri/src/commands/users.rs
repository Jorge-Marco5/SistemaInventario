use tauri::State;

use crate::{
    models::user::{
        ChangePassUser, CreateUser, LoginUser, PaginatedUsers, UpdatePassUser, UpdateUser, User,
        UserQueryParams,
    },
    services::user_service::UserService,
    state::{AppState, SessionUser},
};

#[tauri::command]
pub async fn get_users(
    state: State<'_, AppState>,
    params: UserQueryParams,
) -> Result<PaginatedUsers, String> {
    state.require_admin()?;
    UserService::find_all(&state.db, params).await
}

#[tauri::command]
pub async fn get_user(state: State<'_, AppState>, id: i64) -> Result<User, String> {
    state.require_admin()?;
    UserService::find_one(&state.db, id).await
}

#[tauri::command]
pub async fn create_user(state: State<'_, AppState>, data: CreateUser) -> Result<User, String> {
    state.require_admin()?;
    UserService::create(&state.db, data).await
}

#[tauri::command]
pub async fn login_user(
    state: State<'_, AppState>,
    data: LoginUser,
) -> Result<SessionUser, String> {
    let user = UserService::login(&state.db, data).await?;
    let session_user = SessionUser::from(user);
    state.set_session(session_user.clone())?;
    Ok(session_user)
}

#[tauri::command]
pub async fn logout_user(state: State<'_, AppState>) -> Result<(), String> {
    state.clear_session()
}

#[tauri::command]
pub async fn get_current_user(state: State<'_, AppState>) -> Result<Option<SessionUser>, String> {
    state.get_session()
}

#[tauri::command]
pub async fn update_user(
    state: State<'_, AppState>,
    id: i64,
    data: UpdateUser,
) -> Result<User, String> {
    state.require_admin()?;
    UserService::update(&state.db, id, data).await
}

#[tauri::command]
pub async fn update_password_user(
    state: State<'_, AppState>,
    id: i64,
    data: UpdatePassUser,
) -> Result<User, String> {
    state.require_admin()?;
    UserService::update_password(&state.db, id, data).await
}

#[tauri::command]
pub async fn change_password_user(
    state: State<'_, AppState>,
    data: ChangePassUser,
) -> Result<User, String> {
    let user = state.require_auth()?;
    UserService::change_password(&state.db, user.id, data).await
}

#[tauri::command]
pub async fn delete_user(state: State<'_, AppState>, id: i64) -> Result<(), String> {
    let admin = state.require_admin()?;
    if admin.id == id {
        return Err("No puedes eliminar tu propia cuenta".to_string());
    }
    UserService::delete(&state.db, id).await
}

#[tauri::command]
pub async fn register_first_admin(
    state: State<'_, AppState>,
    data: CreateUser,
) -> Result<SessionUser, String> {
    let user = UserService::register_first_admin(&state.db, data).await?;
    let session_user = SessionUser::from(user);
    state.set_session(session_user.clone())?;
    Ok(session_user)
}

// remember to call `.manage(MyState::default())`
#[tauri::command]
pub async fn user_exists(state: State<'_, AppState>) -> Result<i64, i64> {
    UserService::user_exists(&state.db).await
}
