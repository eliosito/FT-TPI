import { useState } from "react";

export default function ListaTickets({ tickets }) {
    const [busqueda, setBusqueda] = useState("");

    const ticketsFiltrados = tickets.filter((ticket) =>
        String(ticket.codigo).toLowerCase().includes(busqueda.toLowerCase())
    );

    return (
        <section className="caja-panel caja-lista">
            <h2>Lista de entradas</h2>

            <input
                type="search"
                placeholder="Buscar por código"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
            />

            <div className="caja-tabla-contenedor">
                <table className="caja-tabla">
                    <thead>
                        <tr>
                            <th>Código</th>
                            <th>Comprador</th>
                            <th>Tipo</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ticketsFiltrados.map((ticket) => (
                            <tr key={ticket.id_ticket}>
                                <td>{ticket.codigo}</td>
                                <td>{ticket.comprador}</td>
                                <td>{ticket.tipo_entrada}</td>
                                <td>{ticket.estado}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {ticketsFiltrados.length === 0 && (
                    <p className="caja-sin-datos">No hay tickets para mostrar.</p>
                )}
            </div>
        </section>
    );
}