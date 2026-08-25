console.log(
    "MediCare: navegación y permisos iniciados."
);

document.addEventListener(
    "DOMContentLoaded",
    () => {

        iniciarNavegacion();
    }
);

/* =========================================
   CONFIGURACIÓN
========================================= */

const PAGINAS = {

    "dashboard.html": {
        codigo: "DH",
        nombre: "Dashboard"
    },

    "pacientes.html": {
        codigo: "PA",
        nombre: "Pacientes"
    },

    "medicos.html": {
        codigo: "ME",
        nombre: "Médicos"
    },

    "clinicas.html": {
        codigo: "CL",
        nombre: "Clínicas"
    },

    "citas.html": {
        codigo: "CI",
        nombre: "Citas"
    },

    "consultas.html": {
        codigo: "CO",
        nombre: "Consultas"
    },

    "seguimientos.html": {
        codigo: "SE",
        nombre: "Seguimientos"
    },

    "medicamentos.html": {
        codigo: "MD",
        nombre: "Medicamentos"
    },

    "historial.html": {
        codigo: "HI",
        nombre: "Historial médico"
    },

    "usuarios.html": {
        codigo: "US",
        nombre: "Usuarios"
    },

    "reportes.html": {
        codigo: "RE",
        nombre: "Reportes"
    }
};

/* =========================================
   PERMISOS
========================================= */

const PERMISOS = {

    ADMINISTRADOR: {

        general: [
            "dashboard.html",
            "pacientes.html",
            "medicos.html",
            "clinicas.html",
            "citas.html"
        ],

        atencion: [
            "consultas.html",
            "seguimientos.html",
            "medicamentos.html",
            "historial.html"
        ],

        administracion: [
            "usuarios.html",
            "reportes.html"
        ]
    },

    RECEPCIONISTA: {

        general: [
            "dashboard.html",
            "pacientes.html",
            "medicos.html",
            "clinicas.html",
            "citas.html"
        ],

        atencion: [
            "historial.html"
        ],

        administracion: [
            "reportes.html"
        ]
    },

    MEDICO: {

        general: [
            "dashboard.html",
            "citas.html"
        ],

        atencion: [
            "consultas.html",
            "seguimientos.html",
            "medicamentos.html",
            "historial.html"
        ],

        administracion: []
    },

    PACIENTE: {

        general: [
            "dashboard.html",
            "citas.html"
        ],

        atencion: [
            "historial.html"
        ],

        administracion: []
    }
};

/* =========================================
   INICIO
========================================= */

function iniciarNavegacion() {

    const usuarioGuardado =
        sessionStorage.getItem(
            "usuario"
        );

    if (!usuarioGuardado) {

        return;
    }

    let usuario;

    try {

        usuario =
            JSON.parse(
                usuarioGuardado
            );

    } catch (error) {

        sessionStorage.clear();

        window.location.href =
            "index.html";

        return;
    }

    construirSidebar(
        usuario
    );

    validarPaginaActual(
        usuario
    );
}

/* =========================================
   SIDEBAR
========================================= */

function construirSidebar(
    usuario
) {

    const sidebar =
        document.querySelector(
            ".sidebar"
        );

    if (!sidebar) {

        return;
    }

    const permisos =
        PERMISOS[
            usuario.rol
        ];

    if (!permisos) {

        return;
    }

    const paginaActual =
        obtenerPaginaActual();

    let tituloAdministracion =
        "ADMINISTRACIÓN";

    if (
        usuario.rol ===
        "RECEPCIONISTA"
    ) {

        tituloAdministracion =
            "REPORTES";
    }

    sidebar.innerHTML = `

        <div class="sidebar-brand">

            <div class="brand-symbol">
                M
            </div>

            <div>

                <strong>
                    MediCare
                </strong>

                <span>
                    Gestión médica
                </span>

            </div>

        </div>

        ${
            crearSeccion(
                "GENERAL",
                permisos.general,
                paginaActual
            )
        }

        ${
            crearSeccion(
                usuario.rol ===
                    "PACIENTE"
                    ? "MI INFORMACIÓN"
                    : "ATENCIÓN MÉDICA",

                permisos.atencion,
                paginaActual
            )
        }

        ${
            crearSeccion(
                tituloAdministracion,
                permisos.administracion,
                paginaActual
            )
        }

        <div class="sidebar-bottom">

            <button
                type="button"
                id="logoutButton"
                class="logout-button"
            >
                Cerrar sesión
            </button>

        </div>
    `;

    const logout =
        document.getElementById(
            "logoutButton"
        );

    if (logout) {

        logout.addEventListener(
            "click",
            () => {

                sessionStorage.clear();

                window.location.href =
                    "index.html";
            }
        );
    }
}

/* =========================================
   SECCIONES
========================================= */

function crearSeccion(
    titulo,
    paginas,
    paginaActual
) {

    if (
        !paginas
        ||
        !paginas.length
    ) {

        return "";
    }

    return `

        <div class="sidebar-section-title">

            ${titulo}

        </div>

        <nav class="sidebar-nav">

            ${
                paginas
                    .map(
                        pagina =>
                            crearEnlace(
                                pagina,
                                paginaActual
                            )
                    )
                    .join("")
            }

        </nav>
    `;
}

/* =========================================
   ENLACES
========================================= */

function crearEnlace(
    pagina,
    paginaActual
) {

    const configuracion =
        PAGINAS[
            pagina
        ];

    if (!configuracion) {

        return "";
    }

    const active =
        pagina ===
        paginaActual
            ? "active"
            : "";

    return `

        <a
            href="${pagina}"
            class="nav-item ${active}"
        >

            <span class="nav-icon">

                ${configuracion.codigo}

            </span>

            <span>

                ${configuracion.nombre}

            </span>

        </a>
    `;
}

/* =========================================
   VALIDAR PÁGINA
========================================= */

function validarPaginaActual(
    usuario
) {

    const pagina =
        obtenerPaginaActual();

    if (
        !PAGINAS[pagina]
    ) {

        return;
    }

    const permisos =
        PERMISOS[
            usuario.rol
        ];

    if (!permisos) {

        enviarDashboard();

        return;
    }

    const permitidas = [

        ...permisos.general,
        ...permisos.atencion,
        ...permisos.administracion
    ];

    if (
        !permitidas.includes(
            pagina
        )
    ) {

        enviarDashboard();
    }
}

/* =========================================
   DASHBOARD
========================================= */

function enviarDashboard() {

    if (
        obtenerPaginaActual() !==
        "dashboard.html"
    ) {

        window.location.href =
            "dashboard.html";
    }
}

/* =========================================
   PÁGINA ACTUAL
========================================= */

function obtenerPaginaActual() {

    const ruta =
        window.location.pathname;

    let pagina =
        ruta.substring(
            ruta.lastIndexOf("/") + 1
        );

    if (!pagina) {

        pagina =
            "dashboard.html";
    }

    return pagina;
}