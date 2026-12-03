// src/components/RutaOrganizacion.jsx
import { useState, useEffect } from "react";
import { Redirect } from "wouter";
import { getUsuario } from "../auth";
import { traerMisOrgs2 } from "../services/organizaciones";

function RutaOrganizacion({ children }) {
    const usuario = getUsuario();
    const [estado, setEstado] = useState("cargando");   // "cargando" | "permitido" | "denegado" | "error"

    useEffect(() => {
        async function verificar() {
            try {
                const organizaciones = await traerMisOrgs2();
                setEstado(organizaciones.length > 0 ? "permitido" : "denegado");
            } catch (err) {
                console.error(err.response?.status, err.response?.data);
                setEstado("error");
            }
        }

        if (usuario) verificar();
    }, []);

    if (!usuario) return <Redirect to="/login" />;
    if (estado === "cargando") return <p>Cargando...</p>;
    if (estado === "error") return <p className="error">No se pudo verificar tu acceso</p>;

    if (estado === "denegado") {
                console.log("no tenes permiso")
        // Un socio sin organizaciones va a crear una; los demás, al inicio
        return <Redirect to={usuario.socio ? "/private/crear-org" : "/"} replace />;

    }

    return children;
}

export default RutaOrganizacion;