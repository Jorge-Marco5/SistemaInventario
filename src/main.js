dayjs.extend(window.dayjs_plugin_utc);
dayjs.extend(window.dayjs_plugin_timezone);
dayjs.locale('es');

import { initTabs, navigateTo, registerTab, getParam, getParams, setParams } from "./hooks/router.js";

window.addEventListener("DOMContentLoaded", async () => {
  await syncSession();

  const logoutBtn = document.querySelector('#logout');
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

  const profileBtn = document.querySelector('#profile-btn');
  profileBtn.addEventListener('click', async () => {
    try {
      if (!sessionActive()) {
        showToast("No hay sesion activa", "warning");
        return;
      }
      navigateTo('profile');
    } catch (error) {
      showToast(error?.message || error || "Error al navegar a perfil", "danger");
    }
  });

  // Botón de navegación hacia atrás en el historial
  const backPage = document.querySelector('#back-page');
  backPage.addEventListener('click', () => {
    window.history.back();
  });

  // Botón de navegación hacia adelante en el historial
  const forwardPage = document.querySelector('#forward-page');
  forwardPage.addEventListener('click', () => {
    window.history.forward();
  });

  registerTab("login", {
    async mount(container, params) {
      // Cargar la lógica del controlador para la página de login
      const authPage = new AuthPage();
      return await authPage.logicAuthPage(container, params);
    },
    unmount(container) {
      // Template desmontado
    }
  });

  registerTab("register", {
    async mount(container, params) {
      // Cargar la lógica del controlador para el registro del primer administrador
      const authPage = new AuthPage();
      return await authPage.logicRegisterPage(container, params);
    },
    unmount(container) {
      // Template desmontado
    }
  });

  registerTab("profile", {
    async mount(container, params) {
      const authPage = new AuthPage();
      return await authPage.logicProfilePage(container, params);
    },
    unmount(container) {
      // Template desmontado
    }
  });

  // Controlador para el template 'products'
  registerTab("products", {
    async mount(container, params) {
      // Cargar la lógica del controlador para la página de productos
      const productsPage = new ProductsPage();
      return await productsPage.logicProductsPage(container, params);
    },
    unmount(container) {
      // Template desmontado
    }
  });

  // Controlador para el template 'lots'
  registerTab("lots", {
    async mount(container, params = {}) {
      // Cargar la lógica del controlador para la página de lotes
      const lotsPage = new LotsPage();
      return await lotsPage.logicLotsPage(container, params);
    },
    unmount(container) {
      // Cleanup de la pestaña lots
    }
  });

  // Controlador para el template 'operations'
  registerTab("operations", {
    async mount(container, params = {}) {
      const operationsPage = new OperationsPage();
      return await operationsPage.logicOperationsPage(container, params);
    },
    unmount(container) {
      // Cleanup de la pestaña operations
    }
  });

  // Controlador para el template 'categories'
  registerTab("categories", {
    async mount(container, params = {}) {
      const categoriesPage = new CategoriesPage();
      return await categoriesPage.logicCategoriesPage(container, params);
    },
    unmount(container) {
      // Cleanup de la pestaña categories
    }
  });

  // Controlador para el template 'providers'
  registerTab("providers", {
    async mount(container, params = {}) {
      const providersPage = new ProvidersPage();
      return await providersPage.logicProvidersPage(container, params);
    },
    unmount(container) {
      // Cleanup de la pestaña providers
    }
  });

  // Controlador para el template 'users'
  registerTab("users", {
    async mount(container, params) {
      const usersPage = new UsersPage();
      return await usersPage.logicUsersPage(container, params);
    },
    unmount(container) {
      // Template desmontado
    }
  });

  // Iniciar el router una vez sincronizada la sesión y registrados los controladores
  initTabs();
});
