use sqlx::SqlitePool;

use crate::models::user::{CreateUser, PaginatedUsers, UpdateUser, User};
use crate::utils::{escape_like, normalize_date_query};

pub struct UserRepository;

impl UserRepository {
    pub async fn find_all(
        pool: &SqlitePool,
        q: &str,
        limit: i64,
        current_page: i64,
    ) -> Result<PaginatedUsers, sqlx::Error> {
        let offset = (current_page - 1) * limit;

        let q = q.trim();
        let search = format!("%{}%", escape_like(q));
        let date_pattern = match normalize_date_query(q) {
            Some(iso) => format!("{}%", iso),
            None => search.clone(),
        };

        let total: i64 = sqlx::query_scalar(
            r#"
                SELECT COUNT(*)
                FROM users
                WHERE
                    is_deleted = 0
                    AND (
                        name LIKE ? ESCAPE '\'
                        OR lastname LIKE ? ESCAPE '\'
                        OR email LIKE ? ESCAPE '\'
                        OR created_at LIKE ? ESCAPE '\'
                    )
                "#,
        )
        .bind(&search)
        .bind(&search)
        .bind(&search)
        .bind(&date_pattern)
        .fetch_one(pool)
        .await?;

        let users = sqlx::query_as::<_, User>(
            r#"
                SELECT
                    id,
                    name,
                    lastname,
                    email,
                    is_active,
                    is_admin,
                    is_deleted,
                    created_at
                FROM users
                WHERE
                    is_deleted = 0
                    AND (
                        name LIKE ? ESCAPE '\'
                        OR lastname LIKE ? ESCAPE '\'
                        OR email LIKE ? ESCAPE '\'
                        OR created_at LIKE ? ESCAPE '\'
                    )
                ORDER BY id DESC
                LIMIT ?
                OFFSET ?
                "#,
        )
        .bind(&search)
        .bind(&search)
        .bind(&search)
        .bind(&date_pattern)
        .bind(limit)
        .bind(offset)
        .fetch_all(pool)
        .await?;

        let total_pages = if total == 0 {
            0
        } else {
            (total + limit - 1) / limit
        };

        Ok(PaginatedUsers {
            users,
            total,
            limit,
            current_page,
            total_pages,
        })
    }

    pub async fn find_one(pool: &SqlitePool, id: i64) -> Result<User, sqlx::Error> {
        let user = sqlx::query_as::<_, User>(
            r#"
            SELECT
                id,
                name,
                lastname,
                email,
                is_active,
                is_admin,
                is_deleted,
                created_at
            FROM users
            WHERE id = ? AND is_deleted = 0
            "#,
        )
        .bind(id)
        .fetch_one(pool)
        .await?;

        Ok(user)
    }

    pub async fn find_by_email(pool: &SqlitePool, email: &str) -> Result<User, sqlx::Error> {
        let user = sqlx::query_as::<_, User>(
            r#"
            SELECT
                id,
                name,
                lastname,
                is_active,
                is_admin,
                is_deleted,
                email,
                created_at
            FROM users
            WHERE email = ? COLLATE NOCASE
            "#,
        )
        .bind(email)
        .fetch_one(pool)
        .await?;

        Ok(user)
    }

    pub async fn find_by_id_auth(pool: &SqlitePool, id: i64) -> Result<User, sqlx::Error> {
        let user = sqlx::query_as::<_, User>(
            r#"
            SELECT
                id,
                name,
                lastname,
                password,
                is_active,
                is_admin,
                is_deleted,
                email,
                created_at
            FROM users
            WHERE id = ? COLLATE NOCASE AND is_deleted = 0
            "#,
        )
        .bind(id)
        .fetch_one(pool)
        .await?;

        Ok(user)
    }

    pub async fn find_by_email_auth(pool: &SqlitePool, email: &str) -> Result<User, sqlx::Error> {
        let user = sqlx::query_as::<_, User>(
            r#"
            SELECT
                id,
                name,
                lastname,
                password,
                is_active,
                is_admin,
                is_deleted,
                email,
                created_at
            FROM users
            WHERE email = ? COLLATE NOCASE AND is_deleted = 0
            "#,
        )
        .bind(email)
        .fetch_one(pool)
        .await?;

        Ok(user)
    }

    pub async fn create(pool: &SqlitePool, data: CreateUser) -> Result<User, sqlx::Error> {
        sqlx::query_as::<_, User>(
            r#"
            INSERT INTO users (
                name,
                lastname,
                email,
                password
            )
            VALUES (?, ?, ?, ?)

            RETURNING
                id,
                name,
                lastname,
                email,
                is_active,
                is_deleted,
                is_admin,
                created_at
            "#,
        )
        .bind(data.name)
        .bind(data.lastname)
        .bind(data.email)
        .bind(data.password)
        .fetch_one(pool)
        .await
    }

    pub async fn create_admin(pool: &SqlitePool, data: CreateUser) -> Result<User, sqlx::Error> {
        sqlx::query_as::<_, User>(
            r#"
            INSERT INTO users (
                name,
                lastname,
                email,
                password,
                is_active,
                is_admin
            )
            VALUES (?, ?, ?, ?, 1, 1)

            RETURNING
                id,
                name,
                lastname,
                email,
                is_active,
                is_deleted,
                is_admin,
                created_at
            "#,
        )
        .bind(data.name)
        .bind(data.lastname)
        .bind(data.email)
        .bind(data.password)
        .fetch_one(pool)
        .await
    }

    pub async fn update(pool: &SqlitePool, id: i64, data: UpdateUser) -> Result<User, sqlx::Error> {
        sqlx::query_as::<_, User>(
            r#"
            UPDATE users SET name = ?, lastname = ?, email = ?, is_admin = ? WHERE id = ? AND is_deleted = 0

            RETURNING
                id,
                name,
                lastname,
                email,
                is_active,
                is_admin,
                is_deleted,
                created_at
            "#,
        )
        .bind(data.name)
        .bind(data.lastname)
        .bind(data.email)
        .bind(data.is_admin)
        .bind(id)
        .fetch_one(pool)
        .await
    }

    pub async fn update_password(
        pool: &SqlitePool,
        id: i64,
        password: String,
    ) -> Result<User, sqlx::Error> {
        sqlx::query_as::<_, User>(
            r#"
            UPDATE users SET password = ? WHERE id = ? AND is_deleted = 0

            RETURNING
                id,
                name,
                lastname,
                email,
                is_active,
                is_admin,
                is_deleted,
                created_at
            "#,
        )
        .bind(password)
        .bind(id)
        .fetch_one(pool)
        .await
    }

    pub async fn delete(pool: &SqlitePool, id: i64) -> Result<bool, sqlx::Error> {
        let result = sqlx::query(
            r#"
            UPDATE users
            SET is_deleted = 1, is_active = 0
            WHERE id = ? AND is_deleted = 0
            "#,
        )
        .bind(id)
        .execute(pool)
        .await?;

        Ok(result.rows_affected() > 0)
    }

    pub async fn user_exists(pool: &SqlitePool) -> Result<i64, sqlx::Error> {
        let results: i64 = sqlx::query_scalar(
            r#"
                SELECT EXISTS(SELECT 1 FROM users WHERE is_deleted = 0);
                "#,
        )
        .fetch_one(pool)
        .await?;

        Ok(results)
    }
}
