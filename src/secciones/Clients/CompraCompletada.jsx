import { useLocation } from "wouter";
import "./CompraCompletada.css";

export default function CompraCompletada({ compra }) {
    const [, navigate] = useLocation();
    const tickets = compra?.tickets || [];

    return (
        <main className="compra-completada">
            <h1>¡Compra completada!</h1>

            {tickets.map((ticket) => (
                <article
                    className="ticket"
                    key={ticket.id_ticket}
                >
                    <img
                        src={ticket.imagen_evento || "/placeholder.png"}
                        alt={ticket.evento}
                    />

                    <div className="ticket-info">
                        <strong>{ticket.evento}</strong>
                        <span>{ticket.tipo_entrada}</span>
                        <span>
                            {ticket.fecha} · {ticket.hora?.slice(0, 5)}
                        </span>
                        <span>{ticket.lugar}</span>
                    </div>

                    <div className="ticket-estado">
                        <small>CÓDIGO: {ticket.codigo}</small>
                    </div>
                </article>
            ))}

            <button
                type="button"
                onClick={() => navigate("/publico/")}
            >
                Volver al menú
            </button>
        </main>
    );
}