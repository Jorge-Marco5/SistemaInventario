use serde::Deserialize;
use serde::Serialize;
use sqlx::FromRow;

#[derive(Debug, Deserialize)]
pub struct CreateUser {
    pub name: String,
    pub lastname: String,
    pub email: String,
    pub password: String,
}
#[derive(Debug, Deserialize)]
pub struct UpdateUser {
    pub name: String,
    pub lastname: String,
    pub email: String,
    pub is_admin: i64,
}

#[derive(Debug, Deserialize)]
pub struct LoginUser {
    pub email: String,
    pub password: String,
}

#[derive(Debug, Deserialize)]
pub struct UpdatePassUser {
    pub new_password: String,
    pub verify_password: String,
}

#[derive(Debug, Deserialize)]
pub struct ChangePassUser {
    pub password: String,
    pub new_password: String,
    pub verify_password: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UserQueryParams {
    pub q: Option<String>,
    pub limit: Option<i64>,
    pub current_page: Option<i64>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PaginatedUsers {
    pub users: Vec<User>,
    pub total: i64,
    pub limit: i64,
    pub current_page: i64,
    pub total_pages: i64,
}

#[derive(Debug, Serialize, FromRow)]
pub struct User {
    pub id: i64,
    pub name: String,
    pub lastname: String,
    pub email: String,
    #[sqlx(default)]
    #[serde(skip_serializing)]
    pub password: Option<String>,
    pub is_active: i64,
    pub is_admin: i64,
    pub is_deleted: i64,
    pub created_at: String,
}
