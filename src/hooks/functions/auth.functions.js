let currentUser = null;

const authService = new AuthService();

/**
 * Verifica si la sesión está activa en memoria
 * @returns {boolean} true si la sesión está activa, false en caso contrario
 */
function sessionActive() {
    return currentUser !== null;
}

/**
 * Retorna los datos del usuario autenticado actualmente (o null)
 * @returns {Object|null}
 */
function getCurrentUser() {
    return currentUser;
}

/**
 * Sincroniza el estado local de sesión con la sesión en memoria de Rust
 * @returns {Promise<Object|null>}
 */
async function syncSession() {
    try {
        currentUser = await authService.getCurrentUser();
    } catch (error) {
        currentUser = null;
    }
    if (typeof refreshNavigationPermissions === "function") {
        refreshNavigationPermissions();
    }
    return currentUser;
}

async function loginUser(data) {
    try {
        if (!data) {
            throw new Error("Datos de usuario vacíos");
        }

        const email = (data.email || "").trim();
        const password = data.password || "";

        if (!email || !password.trim()) {
            throw new Error("Correo electrónico y contraseña no pueden quedar vacíos");
        }

        const response = await authService.loginUser({ email, password });
        currentUser = response;
        if (typeof refreshNavigationPermissions === "function") {
            refreshNavigationPermissions();
        }
        return response;
    } catch (error) {
        throw new Error(error?.message || error || "Error al iniciar sesión");
    }
}

async function registerFirstAdmin(data) {
    try {
        if (!data) {
            throw new Error("Datos de usuario vacíos");
        }

        const name = (data.name || "").trim();
        const lastname = (data.lastname || "").trim();
        const email = (data.email || "").trim();
        const password = data.password || "";

        if (!name || !lastname || !email || !password.trim()) {
            throw new Error("Todos los campos son obligatorios");
        }

        const response = await authService.registerFirstAdmin({ name, lastname, email, password });
        currentUser = response;
        if (typeof refreshNavigationPermissions === "function") {
            refreshNavigationPermissions();
        }
        return response;
    } catch (error) {
        throw new Error(error?.message || error || "Error al registrar el administrador");
    }
}

async function logoutUser() {
    try {
        await authService.logoutUser();
        currentUser = null;
        if (typeof refreshNavigationPermissions === "function") {
            refreshNavigationPermissions();
        }
    } catch (error) {
        throw new Error(error?.message || error || "Error al cerrar sesión");
    }
}
