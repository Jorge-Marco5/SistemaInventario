class AuthPage {
    /**
     * Logica principal para las paginas de autenticacion
     * @param {*} container
     * @param {*} params
     * @returns
     */
    async logicAuthPage(container, params) {
        if (await userExists() < 1) {
            const registerSection = container.querySelector('.register-section');
            if (registerSection) {
                registerSection.style.display = 'block';
                registerSection.addEventListener('click', (e) => {
                    e.preventDefault();
                    navigateTo('register');
                });
            }
        }

        const form = container.querySelector("#login-form");
        if (!form) return;
        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            const email = container.querySelector("#email").value.trim();
            const password = container.querySelector("#password").value;

            try {
                const response = await loginUser({ email, password });
                console.log("Usuario logueado:", response);
                navigateTo('products');
            } catch (error) {
                showToast(error?.message || error || "Credenciales inválidas", "danger");
            }
        });
    }

    /**
     * Logica principal para el registro del primer usuario administrador
     * @param {*} container
     * @param {*} params
     * @returns
     */
    async logicRegisterPage(container, params) {
        if (await userExists() >= 1) {
            showToast("Ya existe un administrador registrado. Inicia sesión para continuar.", "warning");
            navigateTo('login');
            return;
        }

        const form = container.querySelector("#register-form");
        if (!form) return;
        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            const name = container.querySelector("#name").value.trim();
            const lastname = container.querySelector("#lastname").value.trim();
            const email = container.querySelector("#email").value.trim();
            const password = container.querySelector("#password").value;

            try {
                const response = await registerFirstAdmin({ name, lastname, email, password });
                console.log("Administrador inicial registrado:", response);
                showToast("Cuenta de administrador creada correctamente", "success");
                navigateTo('products');
            } catch (error) {
                showToast(error?.message || error || "Error al registrar el administrador", "danger");
            }
        });
    }

    /**
     * Logica principal para la pagina del perfil del usuario
     * @param {*} container
     * @param {*} params
     * @returns
     */
    async logicProfilePage(container, params) {
        const user = getCurrentUser();
        if (!user) {
            showToast("Usuario no autenticado", "danger");
            navigateTo('login');
            return;
        }

        const profileContainer = container.querySelector("#profile-container");
        if (!profileContainer) return;

        profileContainer.innerHTML = `
            <table style="max-width: 450px; margin-top:5px; min-width: 0px; border-collapse: collapse;">
                <tr>
                    <th>Nombre</th>
                    <th>Apellido</th>
                </tr>
                <tr>
                    <td>${user.name}</td>
                    <td>${user.lastname}</td>
                </tr>
                <tr>
                    <th colspan="2">Correo Electrónico</th>
                </tr>
                <tr>
                    <td colspan="2">${user.email}</td>
                </tr>
                <tr>
                    <th colspan="2">Rol</th>
                </tr>
                <tr>
                    <td colspan="2">${user.is_admin ? "Administrador" : "Usuario"}</td>
                </tr>
            </table>
        `;

        const tableActions = document.createElement("table");
        tableActions.style = "max-width: 450px; margin-top:5px; min-width: 0px; border-collapse: collapse;";

        const trChangePassword = document.createElement("tr");
        const thChangePassword = document.createElement("th");
        thChangePassword.textContent = "Cambiar contraseña";
        const tdChangePassword = document.createElement("td");
        tdChangePassword.style.display = "flex";
        tdChangePassword.style.justifyContent = "center";
        tdChangePassword.style.alignItems = "center";

        const changePasswordBtn = document.createElement("button");
        changePasswordBtn.className = "square primary";
        changePasswordBtn.id = "change-password-btn";
        changePasswordBtn.title = "Cambiar Contraseña";
        changePasswordBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-password"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M12 10v4" /><path d="M10 13l4 -2" /><path d="M10 11l4 2" /><path d="M5 10v4" /><path d="M3 13l4 -2" /><path d="M3 11l4 2" /><path d="M19 10v4" /><path d="M17 13l4 -2" /><path d="M17 11l4 2" /></svg>`
        changePasswordBtn.addEventListener('click', async (e) => {
            const modalHandler = new ModalHandler('modal-container');
            const customModal = {
                title: "Cambiar contraseña",
                description: "Cambia tu contraseña de acceso",
                formContent: [
                    {
                        name: "password",
                        label: "Contraseña actual",
                        placeholder: "Contraseña actual",
                        type: "password",
                        required: true
                    },
                    {
                        name: "new_password",
                        label: "Nueva Contraseña",
                        placeholder: "Nueva contraseña",
                        type: "password",
                        required: true
                    },
                    {
                        name: "verify_password",
                        label: "Verificar Nueva Contraseña",
                        placeholder: "Verifica tu Nueva contraseña",
                        type: "password",
                        required: true
                    }
                ],
                options: {
                    confirmText: "Actualizar",
                    cancelText: "Cancelar",
                    type: "primary"
                }
            };

            const modalData = await modalHandler.callModalForm(customModal);
            try {
                if (!modalData) return;
                await changePasswordUser(modalData);
                showToast(`Contraseña actualizada correctamente`, "success");
            } catch (error) {
                console.error(error);
                showToast(error || "Error al actualizar la contraseña", "danger");
            }
        })

        trChangePassword.appendChild(thChangePassword);
        trChangePassword.appendChild(tdChangePassword);
        tdChangePassword.appendChild(changePasswordBtn);
        tableActions.appendChild(trChangePassword);

        const trLogout = document.createElement("tr");
        const thLogout = document.createElement("th");
        thLogout.textContent = "Cerrar Sesión";
        const tdLogout = document.createElement("td");
        tdLogout.style.display = "flex";
        tdLogout.style.justifyContent = "center";
        tdLogout.style.alignItems = "center";

        const logoutBtn = document.createElement("button");
        logoutBtn.className = "square danger";
        logoutBtn.id = "change-password-btn";
        logoutBtn.title = "Cerrar Sesión";
        logoutBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-logout"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2" /><path d="M9 12h12l-3 -3" /><path d="M18 15l3 -3" /></svg>`
        logoutBtn.addEventListener('click', async () => {
            try {
                if (!sessionActive()) {
                    showToast("No hay sesion activa", "warning");
                    return;
                }
                await logoutUser();
                navigateTo('login');
                showToast("Sesion cerrada", "success");
            } catch (error) {
                showToast(error?.message || error || "Error al cerrar sesion", "danger");
            }
        });

        trLogout.appendChild(thLogout)
        trLogout.appendChild(tdLogout)
        tdLogout.appendChild(logoutBtn)
        tableActions.appendChild(trLogout)


        profileContainer.appendChild(tableActions);
    }
}
