const API_BASE_URL =
    "https://medicare-backend-production-7b85.up.railway.app/api";
/* =========================================
   OBTENER TOKEN
========================================= */

function obtenerTokenSesion() {

    const usuarioGuardado =
        sessionStorage.getItem(
            "usuario"
        );

    if (!usuarioGuardado) {

        return null;
    }

    try {

        const usuario =
            JSON.parse(
                usuarioGuardado
            );

        return usuario.token ||
            null;

    } catch (error) {

        return null;
    }
}

/* =========================================
   REQUEST GLOBAL
========================================= */

async function apiRequest(
    endpoint,
    options = {}
) {

    const token =
        obtenerTokenSesion();

    const configuracion = {

        ...options,

        headers: {

            ...(options.body
                ? {
                    "Content-Type":
                        "application/json"
                }
                : {}
            ),

            ...(token
                ? {
                    "Authorization":
                        `Bearer ${token}`
                }
                : {}
            ),

            ...(options.headers || {})
        }
    };

    let response;

    try {

        response =
            await fetch(
                `${API_BASE_URL}${endpoint}`,
                configuracion
            );

    } catch (error) {

        throw new Error(
            "No se pudo conectar con el servidor. Verifica que Spring Boot esté ejecutándose."
        );
    }

    const contenido =
        await response.text();

    let data =
        null;

    if (contenido) {

        try {

            data =
                JSON.parse(
                    contenido
                );

        } catch (error) {

            data =
                contenido;
        }
    }

    /* =====================================
       SESIÓN EXPIRADA / NO AUTENTICADO
    ====================================== */

    if (
        response.status ===
        401
    ) {

        /*
         * No hacemos esto cuando estamos
         * precisamente intentando iniciar
         * sesión.
         */
        if (
                endpoint !==
                "/auth/login"
        ) {

            sessionStorage.removeItem(
                "usuario"
            );

            if (
                    !window.location.pathname
                            .endsWith(
                                    "index.html"
                            )
            ) {

                window.location.href =
                    "index.html";
            }
        }

        let mensaje =
            "Tu sesión no es válida o ha expirado.";

        if (
                data &&
                typeof data ===
                    "object"
        ) {

            mensaje =
                data.error ||
                data.mensaje ||
                data.message ||
                mensaje;
        }

        throw new Error(
            mensaje
        );
    }

    /* =====================================
       SIN PERMISOS
    ====================================== */

    if (
        response.status ===
        403
    ) {

        let mensaje =
            "No tienes permisos para realizar esta acción.";

        if (
                data &&
                typeof data ===
                    "object"
        ) {

            mensaje =
                data.error ||
                data.mensaje ||
                data.message ||
                mensaje;
        }

        throw new Error(
            mensaje
        );
    }

    /* =====================================
       OTROS ERRORES
    ====================================== */

    if (!response.ok) {

        let mensaje =
            "Ocurrió un error al procesar la solicitud.";

        if (
                data &&
                typeof data ===
                    "object"
        ) {

            mensaje =
                data.error ||
                data.mensaje ||
                data.message ||
                mensaje;

        } else if (
                typeof data ===
                    "string"
                &&
                data.trim()
        ) {

            mensaje =
                data;
        }

        throw new Error(
            mensaje
        );
    }

    return data;
}

/* =========================================
   GLOBAL
========================================= */

window.apiRequest =
    apiRequest;

window.API_BASE_URL =
    API_BASE_URL;