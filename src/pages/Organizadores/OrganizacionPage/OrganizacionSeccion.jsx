import { useEffect, useState } from "react";
import { useParams } from "wouter";
import {
    actualizarOrganizacion,
    traerOrgMia,
} from "../../../services/organizaciones";
import "./OrganizacionSeccion.css";

export default function OrganizacionSeccion() {
    const { id } = useParams();

    const [formulario, setFormulario] = useState({
        nombre: "",
        ubicacion: "",
        portada: "",
    });
    const [archivoPortada, setArchivoPortada] = useState(null);
    const [vistaPortada, setVistaPortada] = useState("");

    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    useEffect(() => {
        async function cargarOrganizacion() {
            setCargando(true);
            setError("");

            try {
                const organizacion = await traerOrgMia(id);

                setFormulario({
                    nombre: organizacion.nombre || "",
                    ubicacion: organizacion.ubicacion || "",
                    portada: organizacion.portada || "",
                });
            } catch (err) {
                console.error(err.response?.status, err.response?.data);
                setError("No se pudieron cargar los datos de la organización.");
            } finally {
                setCargando(false);
            }
        }

        cargarOrganizacion();
    }, [id]);

    // Muestra la portada actual o una vista previa del archivo recién elegido.
    useEffect(() => {
        if (!archivoPortada) {
            setVistaPortada(formulario.portada);
            return;
        }

        const urlTemporal = URL.createObjectURL(archivoPortada);
        setVistaPortada(urlTemporal);

        return () => URL.revokeObjectURL(urlTemporal);
    }, [archivoPortada, formulario.portada]);

    function cambiarCampo(e) {
        const { name, value } = e.target;

        setFormulario((actual) => ({
            ...actual,
            [name]: value,
        }));
    }

    function elegirPortada(e) {
        setArchivoPortada(e.target.files?.[0] || null);
        setError("");
        setMensaje("");
    }

    async function guardar(e) {
        e.preventDefault();
        setError("");
        setMensaje("");

        if (!formulario.nombre.trim() || !formulario.ubicacion.trim()) {
            setError("El nombre y la ubicación son obligatorios.");
            return;
        }

        const datos = new FormData();
        datos.append("nombre", formulario.nombre.trim());
        datos.append("ubicacion", formulario.ubicacion.trim());

        if (archivoPortada) {
            datos.append("portada", archivoPortada);
        }

        try {
            setGuardando(true);

            const respuesta = await actualizarOrganizacion(id, datos);

            // El backend devuelve la URL guardada de la portada.
            if (respuesta.portada) {
                setFormulario((actual) => ({
                    ...actual,
                    portada: respuesta.portada,
                }));
            }

            setArchivoPortada(null);
            setMensaje("Los datos de la organización se actualizaron.");
        } catch (err) {
            console.error(err.response?.status, err.response?.data);

            setError(
                typeof err.response?.data === "string"
                    ? err.response.data
                    : "No se pudieron guardar los cambios."
            );
        } finally {
            setGuardando(false);
        }
    }

    if (cargando) {
        return <p className="seccion-org-mensaje">Cargando organización...</p>;
    }

    return (
        <main className="seccion-org">
            <header className="seccion-org-header">
                <h1>Datos de la organización</h1>
                <p>Actualiza la información que se muestra públicamente.</p>
            </header>

            <form className="seccion-org-form" onSubmit={guardar}>
                <label>
                    <span>Nombre</span>
                    <input
                        name="nombre"
                        value={formulario.nombre}
                        onChange={cambiarCampo}
                        required
                    />
                </label>

                <label>
                    <span>Ubicación</span>
                    <input
                        name="ubicacion"
                        value={formulario.ubicacion}
                        onChange={cambiarCampo}
                        required
                    />
                </label>

                <label>
                    <span>Imagen de portada</span>
                    <input
                        name="portada"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={elegirPortada}
                    />
                </label>

                {vistaPortada && (
                    <img
                        className="seccion-org-portada"
                        src={vistaPortada}
                        alt="Vista previa de portada"
                    />
                )}

                {error && <p className="seccion-org-error">{error}</p>}
                {mensaje && <p className="seccion-org-exito">{mensaje}</p>}

                <button type="submit" disabled={guardando}>
                    {guardando ? "Guardando..." : "Guardar cambios"}
                </button>
            </form>
        </main>
    );
}