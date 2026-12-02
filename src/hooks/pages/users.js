class UsersPage {
    /**
     * Logica principal para la pagina de usuarios
     * @param {*} container 
     * @param {*} params 
     * @returns 
     */
    async logicUsersPage(container, params) {
        const modalHandler = new ModalHandler('modal-container');
        let searchData = '';
        localStorage.setItem('queryLotsByProduct', 0)


        async function getData(search = searchData) {
            let data = [];
            try {
                data = await getUsers(search);
                console.log(data)
            } catch (error) {
                console.error(error)
                showToast(error || "Error al obtener la lista de usuarios", 'danger');
            }
            return {
                title: "Lista de usuarios",
                includeId: true,
                columns: [
                    { header: "ID", field: "id" },
                    { header: "Nombre", field: "name" },
                    {
                        header: "Apellidos",
                        field: "lastname",
                    },
                    {
                        header: "Correo Electronico",
                        field: "email"
                    },
                    {
                        header: "Fecha de creación",
                        field: "created_at",
                        formatter: (val) => `${dayjs.utc(val).tz('America/Mexico_City').format("DD/MM/YYYY HH:mm") || ''}`
                    }
                ],
                data: data.users,
                actions: [
                    {
                        name: "edit",
                        permission: "users:update",
                        title: "Editar usuario",
                        className: "btn-edit square",
                        html: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-edit"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" /><path d="M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" /><path d="M16 5l3 3" /></svg>`,
                        onClick: async (item, index) => {
                            try {

                                const modalData = await drawerHandler.callDrawerForm({
                                    title: "Actualizar usuario",
                                    description: "Actualización de la información de un usuario",
                                    formContent: [
                                        {
                                            name: "name",
                                            label: "Nombre del usuario",
                                            placeholder: "Nombres del usuario.",
                                            type: "text",
                                            value: item.name,
                                            required: true
                                        },
                                        {
                                            name: "lastname",
                                            label: "Apellidos del usuario",
                                            placeholder: "Apellidos del usuario.",
                                            type: "text",
                                            value: item.lastname,
                                            required: true
                                        },
                                        {
                                            name: "email",
                                            label: "Correo electronico",
                                            placeholder: "Correo electronico del usuario",
                                            type: "email",
                                            value: item.email,
                                            required: true
                                        },
                                        {
                                            name: "is_admin",
                                            label: "Es administrador",
                                            type: "select",
                                            options: [
                                                { label: "Sí", value: 1 },
                                                { label: "No", value: 0 }
                                            ],
                                            value: item.is_admin,
                                            valueType: "number",
                                            required: true
                                        }
                                    ],
                                    options: {
                                        confirmText: "Actualizar",
                                        cancelText: "Cancelar",
                                        type: "primary",
                                    }
                                });
                                if (!modalData) return;
                                await updateUser(item.id, modalData);
                                await loadUsersPage(currentSearch);
                                showToast(`Usuario "${modalData.name}" actualizado correctamente`, "success");
                            } catch (error) {
                                showToast(error || "Error al obtener los datos del usuario", "danger");
                            }
                        }
                    }, {
                        name: "update_password",
                        permission: "users:update",
                        title: "Actualizar contraseña del usuario",
                        className: "btn-edit square",
                        html: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-key"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M16.555 3.843l3.602 3.602a2.877 2.877 0 0 1 0 4.069l-2.643 2.643a2.877 2.877 0 0 1 -4.069 0l-.301 -.301l-6.558 6.558a2 2 0 0 1 -1.239 .578l-.175 .008h-1.172a1 1 0 0 1 -.993 -.883l-.007 -.117v-1.172a2 2 0 0 1 .467 -1.284l.119 -.13l.414 -.414h2v-2h2v-2l2.144 -2.144l-.301 -.301a2.877 2.877 0 0 1 0 -4.069l2.643 -2.643a2.877 2.877 0 0 1 4.069 0" /><path d="M15 9h.01" /></svg>`,
                        onClick: async (item, index) => {
                            try {

                                const modalData = await drawerHandler.callDrawerForm({
                                    title: "Actualizar contraseña del usuario",
                                    description: "Actualización de la contraseña de acceso de un usuario",
                                    formContent: [
                                        {
                                            name: "new_password",
                                            label: "Nueva contraseña",
                                            placeholder: "Nueva contraseña del usuario.",
                                            type: "password",
                                            required: true
                                        },
                                        {
                                            name: "verify_password",
                                            label: "Verificar contraseña",
                                            placeholder: "Verificar la nueva contraseña.",
                                            type: "password",
                                            required: true
                                        }
                                    ],
                                    options: {
                                        confirmText: "Actualizar",
                                        cancelText: "Cancelar",
                                        type: "primary",
                                    }
                                });
                                if (!modalData) return;
                                await updatePasswordUser(Number(item.id), modalData);
                                await loadUsersPage(currentSearch);
                                showToast(`Contraseña del usuario "${item.name}" actualizada correctamente`, "success");
                            } catch (error) {
                                showToast(error || "Error al actualizar los datos del usuario", "danger");
                            }
                        }
                    }, {
                        name: "delete",
                        permission: "users:delete",
                        title: "Eliminar usuario",
                        className: "btn-delete square",
                        show: (item) => item.id !== getCurrentUser()?.id,
                        html: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>`,
                        onClick: async (item, index) => {
                            const options = {
                                type: "danger",          // Pone el botón en rojo
                                confirmText: "Eliminar", // Texto del botón afirmativo
                                cancelText: "Cancelar",    // Texto del botón negativo
                                size: "sm"               // Tamaño compacto para diálogos
                            }
                            if (await modalHandler.callModalConfirm('Eliminar usuario', `¿Desea eliminar al usuario "${item.name}" del sistema?. Esta acción no se puede deshacer.`, options)) {
                                try {
                                    const res = await deleteUser(Number(item.id));
                                    showToast(res || `Usuario '${item.name}' eliminado correctamente`, "success")
                                    await loadUsersPage(currentSearch);
                                } catch (error) {
                                    showToast(error || "Error al eliminar el usuario", "danger")
                                }
                            }
                        }
                    }
                ]
            };
        }

        const tableHandler = new TableHandler();
        let currentSearch = '';

        //cargar los datos de productos
        async function loadUsersPage(searchData = '') {
            const data = await getData(searchData);
            tableHandler.renderTable(data);
        }

        /**
         * Busqueda de categorias
         */
        const searchHandler = new SearchHandler();
        const configSearch = {
            showAllow: true
        }
        searchHandler.renderSearch(configSearch);

        searchHandler.on('submit', async (search) => {
            currentSearch = search.value;
            await loadUsersPage(currentSearch);
        });

        const elInput = document.getElementById('fecha-input');
        const elLabel = document.querySelector('label[for="fecha-input"]');

        const fp = flatpickr(elInput, {
            locale: "es",
            dateFormat: "Y-m-d",
            disableMobile: true,
            positionElement: elLabel,
            clickOpens: false,
            onChange: async (selectedDates, dateStr) => {
                if (dateStr) {
                    currentSearch = dateStr;
                    await loadUsersPage(currentSearch);
                }
            }
        });

        elLabel.addEventListener('click', (e) => {
            e.preventDefault();
            fp.toggle();
        });

        /**
         * Cargar los datos al ingresar
         */
        await loadUsersPage(currentSearch);

        /**
         * Modal para agregar nueva categoria
         */
        const btnAddCategorieModal = document.getElementById("add-category-modal")
        if (btnAddCategorieModal) {
            btnAddCategorieModal.addEventListener('click', async (e) => {
                e.preventDefault();
                await renderFormAddCategory();
            });
        }

        async function renderFormAddCategory() {
            const customModal = {
                title: "Nuevo usuario",
                description: "Registro de un nuevo usuario",
                formContent: [
                    {
                        name: "name",
                        label: "Nombre",
                        placeholder: "Nombre del usuario",
                        type: "text",
                        required: true
                    },
                    {
                        name: "lastname",
                        label: "Apellidos",
                        placeholder: "Apelidos del usuario",
                        type: "text",
                        required: true
                    },
                    {
                        name: "email",
                        label: "Correo electronico",
                        placeholder: "Correo electronico del usuario",
                        type: "email",
                        required: true
                    },
                    {
                        name: "password",
                        label: "Contraseña",
                        placeholder: "Contraseña de acceso",
                        type: "password",
                        required: true
                    }
                ],
                options: {
                    confirmText: "Crear usuario",
                    cancelText: "Cancelar",
                    type: "primary"
                }
            };

            const modalData = await modalHandler.callModalForm(customModal);
            try {
                if (!modalData) return;
                await createUser(modalData);
                await loadUsersPage(currentSearch);
                showToast(`Usuario "${modalData.name}" creado correctamente`, "success");
            } catch (error) {
                console.error(error);
                showToast(error || "Error al crear el usuario", "danger");
            }
        }

        // Función de limpieza al desmontar este template
        return () => {
            fp?.destroy?.();
            searchHandler?.destroy?.();
            tableHandler?.destroy?.();
        };
    }
}