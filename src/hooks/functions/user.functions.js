const userService = new UserService();

async function getUsers(q, limit, currentPage) {
    try {
        return await userService.getUsers(q, limit, currentPage);
    } catch (error) {
        throw new Error(error || "Error al listar los usuarios");
    }
}

async function getUser(id) {
    try {
        return await userService.getUserById(id);
    } catch (error) {
        throw new Error(error || "Error al obtener el usuario");
    }
}

async function createUser(data) {
    try {
        //Datos no pueden estár vacios
        if (!data) {
            throw new Error("Datos de usuario vacios");
        }

        //Datos obligatorios del usuario
        if (!data.name || !data.lastname || !data.email || !data.password) {
            throw new Error("Nombre, Apellido, Correo electronico y Contraseña no pueden quedar vacios")
        }

        return await userService.createUser(data);
    } catch (error) {
        throw new Error(error || "Error al crear el usuario");
    }
}

async function updateUser(id, data) {
    try {
        //Datos no pueden estár vacios
        if (!data) {
            throw new Error("Datos de usuario vacios");
        }
        if (!id) {
            throw new Error("No se ha proporcionado un ID de usuario");
        }
        //Datos obligatorios del usuario
        if (!data.name || !data.lastname || !data.email) {
            throw new Error("Nombre, Apellido y correo electronico no pueden quedar vacios")
        }

        return await userService.updateUser(id, data);
    } catch (error) {
        throw new Error(error || "Error al actualizar el usuario");
    }
}

async function updatePasswordUser(id, data) {
    try {
        //Datos no pueden estár vacios
        if (!data) {
            throw new Error("Datos de usuario vacios");
        }
        if (!id) {
            throw new Error("No se ha proporcionado un ID de usuario");
        }
        //Datos obligatorios del usuario
        if (!data.new_password || !data.verify_password) {
            throw new Error("La nueva contraseña y su verificación no pueden quedar vacias")
        }

        if (data.new_password !== data.verify_password) {
            throw new Error("La nueva contraseña y su verificación no coinciden")
        }

        return await userService.updatePassword(id, data);
    } catch (error) {
        throw new Error(error || "Error al actualizar el usuario");
    }
}

async function changePasswordUser(data) {
    try {
        //Datos no pueden estár vacios
        if (!data) {
            throw new Error("Datos de usuario vacios");
        }

        if (!data.password || !data.new_password || !data.verify_password) {
            throw new Error("Datos incompletos")
        }

        if (data.new_password !== data.verify_password) {
            throw new Error("La nueva contraseña y su verificación no coinciden")
        }

        return await userService.changePassword(data);
    } catch (error) {
        throw new Error(error || "Error al actualizar el usuario");
    }
}

async function deleteUser(id) {
    try {
        return await userService.deleteUser(id);
    } catch (error) {
        throw new Error(error || "Error al eliminar el usuario");
    }
}

async function userExists() {
    try {
        return await userService.userExists();
    } catch (error) {
        throw new Error(error || "Error al obtener los datos");
    }
}