import { useEffect, useMemo, useState } from "react";
import api from "../../api";
import "./PanelAdmin.css";
import { Link} from "wouter";

export default function PanelAdmin() {
    const [seccion, setSeccion] = useState("eventos");
    const [busqueda, setBusqueda] = useState("");
    const [eventos, setEventos] = useState([]);
    const [publicaciones, setPublicaciones] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    async function cargarContenido() {
        try {
            setError("");
            const respuesta = await api.get("/admin/contenido");

            setEventos(respuesta.data.eventos);
            setPublicaciones(respuesta.data.publicaciones);
        } catch (err) {
            console.error(err.response?.status, err.response?.data);
            setError("No se pudo cargar el contenido.");
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        cargarContenido();
    }, []);

    const elementos = seccion === "eventos" ? eventos : publicaciones;

    const elementosFiltrados = useMemo(() => {
        const termino = busqueda.trim().toLowerCase();

        if (!termino) return elementos;

        return elementos.filter((elemento) => {
            const texto = seccion === "eventos"
                ? `${elemento.nombre} ${elemento.lugar || ""}`
                : elemento.titulo;

            return texto.toLowerCase().includes(termino);
        });
    }, [elementos, busqueda, seccion]);

    async function eliminar(elemento) {
        const esEvento = seccion === "eventos";
        const nombre = esEvento ? elemento.nombre : elemento.titulo;
        const tipo = esEvento ? "evento" : "publicación";

        if (!window.confirm(`¿Desactivar ${tipo} "${nombre}"?`)) return;

        try {
            await api.delete(
                esEvento
                    ? `/admin/eventos/${elemento.id_evento}`
                    : `/admin/publicaciones/${elemento.id_publicacion}`
            );

            await cargarContenido();
        } catch (err) {
            console.error(err.response?.status, err.response?.data);
            setError(`No se pudo desactivar ${tipo}.`);
        }
    }

    if (cargando) {
        return <main className="admin-panel"><p>Cargando...</p></main>;
    }

    return (
        <main className="admin-panel">
            <header className="admin-panel-header">
                <div>
                    <h1>Panel de administración</h1>
                    <p>Busca y desactiva eventos o publicaciones.</p>
                </div>
                <Link className="admin-volver-inicio" href="/publico/">
                    Volver al inicio
                </Link>
            </header>

            <div className="admin-panel-controles">
                <div className="admin-panel-tabs">
                    <button
                        type="button"
                        className={seccion === "eventos" ? "activo" : ""}
                        onClick={() => setSeccion("eventos")}
                    >
                        Eventos
                    </button>

                    <button
                        type="button"
                        className={seccion === "publicaciones" ? "activo" : ""}
                        onClick={() => setSeccion("publicaciones")}
                    >
                        Publicaciones
                    </button>
                </div>

                <input
                    type="search"
                    placeholder={`Buscar ${seccion}...`}
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />
            </div>

            {error && <p className="admin-panel-error">{error}</p>}

            {elementosFiltrados.length === 0 ? (
                <p className="admin-panel-vacio">No se encontraron resultados.</p>
            ) : (
                <div className="admin-panel-lista">
                    {elementosFiltrados.map((elemento) => {
                        const esEvento = seccion === "eventos";
                        const id = esEvento
                            ? elemento.id_evento
                            : elemento.id_publicacion;
                        const nombre = esEvento
                            ? elemento.nombre
                            : elemento.titulo;
                        const activo = Number(elemento.activo) === 1;

                        return (
                            <article className="admin-panel-item" key={id}>
                                <div>
                                    <h2>{nombre}</h2>

                                    {esEvento && (
                                        <p>
                                            {elemento.fecha
                                                ? String(elemento.fecha).slice(0, 10)
                                                : "Sin fecha"}
                                            {elemento.lugar
                                                ? ` · ${elemento.lugar}`
                                                : ""}
                                        </p>
                                    )}

                                    <span className={activo ? "estado-activo" : "estado-inactivo"}>
                                        {activo ? "Activo" : "Inactivo"}
                                    </span>
                                </div>

                                {activo && (
                                    <button
                                        type="button"
                                        onClick={() => eliminar(elemento)}
                                    >
                                        Desactivar
                                    </button>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}
        </main>
    );
}