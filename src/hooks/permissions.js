/**
 * Matriz central de permisos basada en docs/table_roles.md
 * Roles:
 * - admin: is_admin === true || is_admin === 1
 * - user:  is_admin === false || is_admin === 0
 */
const PERMISSIONS = {
    admin: {
        users: { read: true, create: true, update: true, delete: true },
        categories: { read: true, create: true, update: true, delete: true },
        providers: { read: true, create: true, update: true, delete: true },
        products: { read: true, create: true, update: true, delete: true, out_stock: true },
        operations: { read: true, create: true, update: true, delete: true },
        lots: { read: true, create: true, update: true, delete: true },
        profile: { read: true, create: true, update: true, delete: true },
    },
    user: {
        users: { read: false, create: false, update: false, delete: false },
        categories: { read: true, create: false, update: false, delete: false },
        providers: { read: true, create: false, update: false, delete: false },
        products: { read: true, create: false, update: false, delete: false, out_stock: true },
        operations: { read: false, create: false, update: false, delete: false },
        lots: { read: true, create: false, update: false, delete: false },
        profile: { read: true, create: true, update: true, delete: true },
    }
};

/**
 * Obtiene el rol actual del usuario en sesión ('admin', 'user' o null)
 * @returns {'admin'|'user'|null}
 */
function getUserRole() {
    if (typeof getCurrentUser !== "function") return null;
    const user = getCurrentUser();
    if (!user) return null;
    return Boolean(user.is_admin) ? "admin" : "user";
}

/**
 * Evalúa si el usuario actual tiene permiso para una acción en un recurso.
 * Soporta:
 * - can("products", "create")
 * - can("products:create")
 * @param {string} resourceOrKey
 * @param {string} [action]
 * @returns {boolean}
 */
function can(resourceOrKey, action) {
    const role = getUserRole();
    if (!role) return false;

    let resource = resourceOrKey;
    let act = action;

    if (typeof resourceOrKey === "string" && !act && resourceOrKey.includes(":")) {
        const parts = resourceOrKey.split(":");
        resource = parts[0].trim();
        act = parts[1].trim();
    }

    if (!resource || !act) return false;
    return Boolean(PERMISSIONS[role]?.[resource]?.[act]);
}

/**
 * Determina si el usuario actual puede acceder a una pestaña/ruta
 * @param {string} tabId
 * @returns {boolean}
 */
function canAccessTab(tabId) {
    if (!tabId) return false;
    if (tabId === "login") return true;
    if (tabId === "register") return true;
    return can(tabId, "read");
}

/**
 * Oculta o muestra todos los elementos con [data-permission="recurso:accion"]
 * dentro del nodo indicado (por defecto todo el documento).
 * @param {ParentNode} [root=document]
 */
function applyPermissions(root = document) {
    if (!root || typeof root.querySelectorAll !== "function") return;

    const elements = root.querySelectorAll("[data-permission]");
    elements.forEach((el) => {
        const key = el.getAttribute("data-permission");
        if (!key) return;

        const allowed = can(key);
        el.classList.toggle("permission-hidden", !allowed);
        el.setAttribute("aria-hidden", String(!allowed));
    });
}

/**
 * Actualiza la visibilidad de los elementos globales de navegación según la sesión actual
 */
function refreshNavigationPermissions() {
    const header = document.querySelector(".header");
    if (header) {
        applyPermissions(header);
    }

    const logoutBtn = document.querySelector("#logout");
    if (logoutBtn) {
        const active = typeof sessionActive === "function" && sessionActive();
        logoutBtn.classList.toggle("permission-hidden", !active);
    }

    const profileBtn = document.querySelector("#profile-btn");
    if (profileBtn) {
        const active = typeof sessionActive === "function" && sessionActive();
        profileBtn.classList.toggle("permission-hidden", !active);
    }
}
