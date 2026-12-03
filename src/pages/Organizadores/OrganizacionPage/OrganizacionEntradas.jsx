import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { traerEntradasOrg } from "../../../services/ControlPanel";
import "./OrganizacionEntradas.css";
import { Link } from "wouter";

export default function OrgEntradas() {
    const { id } = useParams();
    const [eventos, setEventos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function cargar() {
            setCargando(true);
            setError("");

            try {
                const datos = await traerEntradasOrg(id);
                setEventos(datos);
            } catch (err) {
                console.error(err.response?.status, err.response?.data);
                setError("No se pudieron cargar las entradas");
            } finally {
                setCargando(false);
            }
        }

        cargar();
    }, [id]);

    if (cargando) return <p>Cargando entradas...</p>;
    if (error) return <p>{error}</p>;

    return (
        <section className="org-entradas">
            <div className="org-entradas-header">
                <h1>Entradas</h1>
                <p>Ventas y capacidad de tus eventos</p>
            </div>

            {eventos.length === 0 ? (
                <p>Esta organización todavía no tiene eventos.</p>
            ) : (
                <div className="org-entradas-grid">
                    {eventos.map((evento) => {
                        const capacidad = Number(evento.capacidad) || 0;
                        const vendidas = Number(evento.entradas_vendidas) || 0;
                        const porcentaje = capacidad > 0
                            ? Math.min((vendidas / capacidad) * 100, 100)
                            : 0;

                        return (
                            <article className="entrada-evento-card" key={evento.id_evento}>
                                <div className="entrada-evento-imagen">
                                    <img
                                        src={evento.imagen || "/placeholder.png"}
                                        alt={evento.nombre}
                                    />
                                </div>

                                <div className="entrada-evento-info">
                                    <h2>{evento.nombre}</h2>
                                    <p className="entrada-evento-hora">
                                        ◷ Hora: {evento.hora || "Sin horario"}
                                    </p>

                                    <p className="entrada-evento-conteo">
                                        <strong>{vendidas}</strong> de {capacidad}
                                    </p>
                                    <span className="entrada-evento-etiqueta">
                                        Entradas vendidas / Capacidad
                                    </span>

                                    <div
                                        className="entrada-evento-barra"
                                        role="progressbar"
                                        aria-label={`Entradas vendidas para ${evento.nombre}`}
                                        aria-valuemin="0"
                                        aria-valuemax={capacidad}
                                        aria-valuenow={vendidas}
                                    >
                                        <div style={{ width: `${porcentaje}%` }} />
                                    </div>

                                    <Link
                                        className="entrada-evento-gestionar"
                                        href={`/evento/${evento.id_evento}/gestion`}
                                    >
                                        Gestionar
                                    </Link>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}