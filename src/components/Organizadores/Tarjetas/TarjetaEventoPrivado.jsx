import "./TarjetaEventoPrivado.css";

function mostrarFecha(fecha) {
    if (!fecha) return "Sin fecha";

    // Evita desfases de zona horaria al formatear una fecha YYYY-MM-DD.
    const [year, month, day] = String(fecha).slice(0, 10).split("-");
    return `${day}/${month}/${year}`;
}

export default function TarjetaEventoPrivado({ evento, onEliminar, onEditar }) {
    const capacidad = Number(evento.capacidad) || 0;
    const vendidas = Number(evento.entradas_vendidas) || 0;
    const disponibles = Math.max(capacidad - vendidas, 0);
    const porcentaje = capacidad > 0
        ? Math.min((vendidas / capacidad) * 100, 100)
        : 0;

    return (
        <article className="tarjeta-evento-privado">
            <div className="tarjeta-evento-privado-imagen">
                <img
                    src={evento.imagen || "/placeholder.png"}
                    alt={evento.nombre}
                />
            </div>

            <div className="tarjeta-evento-privado-info">
                <div className="tarjeta-evento-privado-titulo">
                    <h3>{evento.nombre}</h3>
                </div>

                <p className="tarjeta-evento-privado-dato">
                    <span aria-hidden="true">◷</span>
                    Hora: {evento.hora?.slice(0, 5) || "Sin horario"}
                </p>

                <p className="tarjeta-evento-privado-dato">
                    <span aria-hidden="true">▢</span>
                    Fecha: {mostrarFecha(evento.fecha)}
                </p>

                <p className="tarjeta-evento-privado-dato tarjeta-evento-privado-lugar">
                    <span aria-hidden="true">⌖</span>
                    Ubicación: {evento.lugar || "Sin ubicación"}
                </p>

                <div className="tarjeta-evento-privado-ventas">
                    <span>
                        <strong>{vendidas}</strong> vendidas de {capacidad}
                    </span>
                    <span>{disponibles} disponibles</span>
                </div>

                <div
                    className="tarjeta-evento-privado-barra"
                    role="progressbar"
                    aria-label={`Entradas vendidas para ${evento.nombre}`}
                    aria-valuemin="0"
                    aria-valuemax={capacidad}
                    aria-valuenow={vendidas}
                >
                    <div style={{ width: `${porcentaje}%` }} />
                </div>
            </div>
            <div className="tarjeta-evento-privado-acciones">
                {onEditar && (
                    <button
                        type="button"
                        className="tarjeta-evento-editar"
                        onClick={onEditar}
                    >
                        Editar
                    </button>
                )}

                {onEliminar && (
                    <button
                        type="button"
                        className="tarjeta-eliminar"
                        onClick={onEliminar}
                    >
                        Eliminar
                    </button>
                )}
            </div>
        </article>
    );
}