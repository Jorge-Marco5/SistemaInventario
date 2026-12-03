class AuthService {
    /**
     * Inicio de sesion de un usuario existente
     * @param {{email: String, password: String}} data
     * @returns {Promise<Object>}
     */
    async loginUser(data) {
        return await invoke('login_user', { data });
    }

    /**
     * Registra el primer usuario administrador del sistema
     * @param {{name: String, lastname: String, email: String, password: String}} data
     * @returns {Promise<Object>}
     */
    async registerFirstAdmin(data) {
        return await invoke('register_first_admin', { data });
    }

    /**
     * Cierra la sesion activa en el backend
     * @returns {Promise<void>}
     */
    async logoutUser() {
        return await invoke('logout_user');
    }

    /**
     * Consulta la sesion activa almacenada en memoria de Rust
     * @returns {Promise<Object|null>}
     */
    async getCurrentUser() {
        return await invoke('get_current_user');
    }
}
