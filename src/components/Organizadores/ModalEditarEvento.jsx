import { useState } from "react";
import Modal from "../Modal";
import { actualizarEvento } from "../../services/eventosOrg";
import "./ModalCrearEvento.css";

export default function ModalEditarEvento({
    idOrg,
    evento,
    onCerrar,
    onEditado,
}) {
    const [nombre, setNombre] = useState(evento.nombre || "");
    const [descripcion, setDescripcion] = useState(evento.descripcion || "");
    const [fecha, setFecha] = useState(
        String(evento.fecha || "").slice(0, 10)
    );
    const [hora, setHora] = useState(evento.hora?.slice(0, 5) || "");
    const [lugar, setLugar] = useState(evento.lugar || "");
    const [capacidad, setCapacidad] = useState(evento.capacidad || "");
    const [imagen, setImagen] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState("");

    async function guardar(e) {
        e.preventDefault();
        setError("");

        const datos = new FormData();
        datos.append("nombre", nombre.trim());
        datos.append("descripcion", descripcion.trim());
        datos.append("fecha", fecha);
        datos.append("hora", hora);
        datos.append("lugar", lugar.trim());
        datos.append("capacidad", capacidad);

        if (imagen) {
            datos.append("imagen", imagen);
        }

        try {
            setEnviando(true);
            await actualizarEvento(idOrg, evento.id_evento, datos);
            await onEditado();
        } catch (err) {
            console.error(err.response?.status, err.response?.data);

            setError(
                typeof err.response?.data === "string"
                    ? err.response.data
                    : "No se pudo actualizar el evento."
            );
        } finally {
            setEnviando(false);
        }
    }

    return (
        <Modal abierto={true} onCerrar={onCerrar} variante="priv">
            <form className="modalE-form" onSubmit={guardar}>
                <div className="modalE-header">
                    <div className="modalE-icono">✎</div>
                    <div>
                        <h3>Editar evento</h3>
                        <p>Actualiza los datos del evento. Las entradas no cambian.</p>
                    </div>
                </div>

                <label className="modalE-campo">
                    <span>Nombre</span>
                    <input
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        required
                    />
                </label>

                <label className="modalE-campo">
                    <span>Descripción</span>
                    <textarea
                        value={descripcion}
                        onChange={(e) => setDescripcion(e.target.value)}
                    />
                </label>

                <div className="modalE-fila">
                    <label className="modalE-campo">
                        <span>Fecha</span>
                        <input
                            type="date"
                            value={fecha}
                            onChange={(e) => setFecha(e.target.value)}
                            required
                        />
                    </label>

                    <label className="modalE-campo">
                        <span>Horario</span>
                        <input
                            type="time"
                            value={hora}
                            onChange={(e) => setHora(e.target.value)}
                            required
                        />
                    </label>
                </div>

                <div className="modalE-fila">
                    <label className="modalE-campo">
                        <span>Ubicación</span>
                        <input
                            value={lugar}
                            onChange={(e) => setLugar(e.target.value)}
                            required
                        />
                    </label>

                    <label className="modalE-campo">
                        <span>Capacidad</span>
                        <input
                            type="number"
                            min="1"
                            value={capacidad}
                            onChange={(e) => setCapacidad(e.target.value)}
                            required
                        />
                    </label>
                </div>

                {evento.imagen && !imagen && (
                    <div>
                        <img
                            src={evento.imagen}
                            alt="Portada actual del evento"
                            style={{ maxWidth: 160, borderRadius: 8 }}
                        />
                        <p>Si no eliges otra imagen, se conserva la actual.</p>
                    </div>
                )}

                <label className="modalE-campo">
                    <span>Cambiar imagen (opcional)</span>
                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => setImagen(e.target.files?.[0] || null)}
                    />
                </label>

                {error && <p className="modalE-error">{error}</p>}

                <div className="modalE-footer">
                    <button
                        type="button"
                        className="modalE-cancelar"
                        onClick={onCerrar}
                        disabled={enviando}
                    >
                        Cancelar
                    </button>

                    <button
                        type="submit"
                        className="modalE-enviar"
                        disabled={enviando}
                    >
                        {enviando ? "Guardando..." : "Guardar cambios"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}