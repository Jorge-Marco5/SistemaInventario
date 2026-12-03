class UserService {
    /**
     * Obtener la lista de usuarios registrados
     * @param {*} q Busqueda a partir de un texto
     * @param {*} limit Limite de resultados
     * @param {*} currentPage Pagina actual
     * @returns 
     */
    async getUsers(q, limit, currentPage) {
        return await invoke("get_users", {
            params: {
                q: q || '',
                limit: limit || 10,
                currentPage: currentPage || 1
            }
        });
    }

    /**
     * Obtiene la informacion de un usuario
     */
    async getUserById(id) {
        return await invoke('get_user', { id });
    }

    /**
     * Registro de un nuevo usuario
     * @param {{name:String, email: String}} data 
     * @returns 
     */
    async createUser(data) {
        return await invoke('create_user', { data });
    }

    /**
     * Actualizacion de un usuario existente
     * @param {String} id 
     * @param {{name:String, email: String}} data 
     * @returns 
     */
    async updateUser(id, data) {
        return await invoke('update_user', { id, data });
    }

    /**
     * Actualizacion de la contraseña de un usuario existente
     * @param {String} id 
     * @param {{new_password: String, verify_password: String}} data 
     * @returns 
     */
    async updatePassword(id, data) {
        return await invoke('update_password_user', { id, data });
    }

    /**
     * Cambia la contraseña del usuario de la sesión actual
     * @param {String} id 
     * @param {{new_password: String, verify_password: String}} data 
     * @returns 
     */
    async changePassword(data) {
        return await invoke('change_password_user', { data });
    }

    /**
     * Elimina un usuario del sistema
     * @param {String} id 
     * @returns 
     */
    async deleteUser(id) {
        return await invoke('delete_user', { id });
    }

    /**
     * Retorna si ya existen usuarios registrados
     * @returns 
     */
    async userExists() {
        return await invoke('user_exists');
    }
}