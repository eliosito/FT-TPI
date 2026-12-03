import { useEffect, useState } from "react";
import { traerMisTickets } from "../../services/tickets";
import "./Rastro.css";

function mostrarFecha(fecha) {
    if (!fecha) return "Sin fecha";

    const valor = String(fecha);
    const [anio, mes, dia] = valor.slice(0, 10).split("-");

    if (!anio || !mes || !dia) return valor;
    return `${dia}-${mes}`;
}

function mostrarFechaCompra(fecha) {
    if (!fecha) return "Sin fecha";

    const valor = new Date(fecha);
    if (Number.isNaN(valor.getTime())) return String(fecha);

    return valor.toLocaleDateString("es-AR");
}

function mostrarEstado(estado) {
    if (estado === "valido") return "ACTIVO";
    return estado ? estado.toUpperCase() : "SIN ESTADO";
}

function mostrarMetodoPago(metodo) {
    if (!metodo) return "No especificado";
    return metodo.replaceAll("_", " ").toUpperCase();
}

export default function Rastro() {
    const [tickets, setTickets] = useState([]);
    const [ticketSeleccionado, setTicketSeleccionado] = useState(null);
    const [codigoVisible, setCodigoVisible] = useState(false);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let vigente = true;

        async function cargarTickets() {
            try {
                const datos = await traerMisTickets();

                if (!vigente) return;

                setTickets(datos);
                setTicketSeleccionado(datos[0] || null);
            } catch (err) {
                console.error(err.response?.status, err.response?.data);

                if (vigente) {
                    setError(
                        err.response?.status === 401
                            ? "Iniciá sesión para ver tus tickets."
                            : "No se pudieron cargar tus tickets."
                    );
                }
            } finally {
                if (vigente) setCargando(false);
            }
        }

        cargarTickets();

        return () => {
            vigente = false;
        };
    }, []);

    function seleccionarTicket(ticket) {
        setTicketSeleccionado(ticket);
        setCodigoVisible(false);
    }

    if (cargando) {
        return <main className="rastro-pagina"><p>Cargando tus entradas...</p></main>;
    }

    if (error) {
        return <main className="rastro-pagina"><p className="rastro-error">{error}</p></main>;
    }

    return (
        <main className="rastro-pagina">
            <section className="rastro-lista">
                <h1>Entradas</h1>

                {tickets.length === 0 ? (
                    <p className="rastro-vacio">Todavía no tienes tickets.</p>
                ) : (
                    tickets.map((ticket) => (
                        <article className="rastro-item" key={ticket.id_ticket}>
                            <img
                                className="rastro-item-imagen"
                                src={ticket.imagen_evento || "/placeholder.png"}
                                alt={ticket.evento}
                            />

                            <div className="rastro-item-info">
                                <strong>{ticket.organizador}</strong>
                                <span>Lugar: {ticket.lugar || "Sin lugar"}</span>
                                <span>Fecha: {mostrarFecha(ticket.fecha)}</span>
                                <strong className="rastro-item-evento">
                                    {ticket.evento}
                                </strong>
                            </div>

                            <button
                                type="button"
                                className="rastro-ver-comprobante"
                                onClick={() => seleccionarTicket(ticket)}
                            >
                                Ver comprobante <span aria-hidden="true">›</span>
                            </button>
                        </article>
                    ))
                )}
            </section>

            <section className="rastro-comprobante">
                {ticketSeleccionado ? (
                    <>
                        <h2>Comprobante N°{ticketSeleccionado.id_ticket}</h2>

                        <img
                            className="rastro-comprobante-imagen"
                            src={ticketSeleccionado.imagen_evento || "/placeholder.png"}
                            alt={ticketSeleccionado.evento}
                        />

                        <div className="rastro-datos">
                            <p><strong>Evento:</strong> {ticketSeleccionado.evento}</p>
                            <p><strong>Fecha:</strong> {mostrarFecha(ticketSeleccionado.fecha)}</p>
                            <p><strong>Organizador:</strong> {ticketSeleccionado.organizador}</p>
                            <p><strong>Lugar:</strong> {ticketSeleccionado.lugar || "Sin lugar"}</p>
                        </div>

                        <div className="rastro-datos rastro-datos-compra">
                            <p><strong>Titular:</strong> Mi cuenta</p>
                            <p><strong>Fecha compra:</strong> {mostrarFechaCompra(ticketSeleccionado.fecha_compra)}</p>
                            <p><strong>Método pago:</strong> {mostrarMetodoPago(ticketSeleccionado.metodo_pago)}</p>
                            <p><strong>Tipo entrada:</strong> {ticketSeleccionado.tipo_entrada}</p>
                            <p><strong>Número entrada:</strong> {ticketSeleccionado.id_ticket}</p>
                        </div>

                        <div className="rastro-codigo">
                            <span>Código único</span>
                            <strong>
                                {codigoVisible ? ticketSeleccionado.codigo : "••••••••"}
                            </strong>
                        </div>

                        <div className="rastro-acciones">
                            <button
                                type="button"
                                onClick={() => setCodigoVisible((visible) => !visible)}
                            >
                                {codigoVisible ? "Tapar código" : "Revelar código"}
                            </button>

                            <button
                                type="button"
                                className="rastro-salir"
                                onClick={() => {
                                    setTicketSeleccionado(null);
                                    setCodigoVisible(false);
                                }}
                            >
                                Cerrar
                            </button>
                        </div>
                    </>
                ) : (
                    <p className="rastro-seleccion">
                        Selecciona una entrada para ver su comprobante.
                    </p>
                )}
            </section>
        </main>
    );
}