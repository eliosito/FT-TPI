import { useState } from "react";
import api from "../../api";
import Modal from "../Modal";
import { LuCalendarPlus } from "react-icons/lu";
import "./ModalCrearEvento.css";
import Modal from "../../components/Modal"

export default function ModalCrearEvento({ idOrg, onCerrar, onCreada }) {
    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [fecha, setFecha] = useState("");
    const [hora, setHora] = useState("");
    const [lugar, setLugar] = useState("");
    const [capacidad, setCapacidad] = useState("");
    const [error, setError] = useState(null);

    async function enviar(e) {
        e.preventDefault();
        try {
            await api.post("eventos/crear", {
                nombre,
                descripcion,
                organizacion_id: idOrg,
                fecha,
                capacidad,
                lugar,
                hora,
            });
            onCreada();
        } catch (err) {
            console.error(err.response?.status, err.response?.data);
            setError(err.response?.data || "No se pudo crear el evento");
        }
    }

    return (
        <Modal abierto={true} onCerrar={onCerrar} variante="priv">
            <form className="modalE-form" onSubmit={enviar}>

                <div className="modalE-header">
                    <div className="modalE-icono"><LuCalendarPlus /></div>
                    <div>
                        <h3>Crear evento</h3>
                        <p>Completa los datos para publicar tu evento</p>
                    </div>
                </div>

                <label className="modalE-campo">
                    <span>Titulo del evento</span>
                    <input
                        placeholder="Ej. Fiesta de Primavera"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        required
                    />
                </label>

                <label className="modalE-campo">
                    <span>Descripcion</span>
                    <textarea
                        placeholder="Conta que ofrece la fiesta, artistas, musica, beneficios..."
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
                        <span>Ubicacion</span>
                        <input
                            placeholder="Seleccionar local"
                            value={lugar}
                            onChange={(e) => setLugar(e.target.value)}
                            required
                        />
                    </label>

                    <label className="modalE-campo">
                        <span>Capacidad total</span>
                        <input
                            type="number"
                            min="1"
                            placeholder="600 personas"
                            value={capacidad}
                            onChange={(e) => setCapacidad(e.target.value)}
                            required
                        />
                    </label>
                </div>

                <div className="modalE-footer">
                    <button type="button" className="modalE-cancelar" onClick={onCerrar}>Cancelar</button>
                    <button type="submit" className="modalE-enviar">Continuar</button>
                </div>

                {error && <p className="modalE-error">{error}</p>}

            </form>
        </Modal>
    );
}