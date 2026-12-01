class AuthPage {
    /**
     * Logica principal para las paginas de autenticacion
     * @param {*} container
     * @param {*} params
     * @returns
     */
    async logicAuthPage(container, params) {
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
}
