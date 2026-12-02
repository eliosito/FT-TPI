import { useState } from "react";
import api from "../../api";
import { LuCalendarPlus } from "react-icons/lu";
import "./ModalCrearEvento.css";
import Modal from "../../components/Modal"

export default function ModalCrearEvento({ idOrg, onCerrar, onCreada }) {
    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [imgUrl, setImgUrl] = useState("");
    const [fecha, setFecha] = useState("");
    const [hora, setHora] = useState("");
    const [lugar, setLugar] = useState("");
    const [capacidad, setCapacidad] = useState("");
    const [error, setError] = useState("");
    const [archivo, setArchivo] = useState(null)
    const [enviando, setEnviando] = useState(false);

    const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
    const MAX_MB = 5;

    function elegirArchivo(e) {
        const elegido = e.target.files[0];
        setError("");

        if (!elegido) {
            setArchivo(null);
            return;
        }

        if (!TIPOS_PERMITIDOS.includes(elegido.type)) {
            setError("Elegí una imagen jpg, png, webp o gif");
            e.target.value = "";        // limpia el campo
            setArchivo(null);
            return;
        }

        if (elegido.size > MAX_MB * 1024 * 1024) {
            setError(`La imagen no puede pesar más de ${MAX_MB} MB`);
            e.target.value = "";
            setArchivo(null);
            return;
        }

        setArchivo(elegido);
    }



    async function enviar(e) {
        e.preventDefault();
        setEnviando(true);
        setError("");
        try {
            const datos = new FormData();
            datos.append("nombre", nombre.trim());
            datos.append("descripcion", descripcion.trim());
            datos.append("organizacion_id", idOrg);
            datos.append("fecha", fecha.trim());
            datos.append("capacidad", capacidad.trim());
            datos.append("lugar", lugar.trim());
            datos.append("hora", hora.trim());

            if (archivo) {
                datos.append("imagen", archivo);          // el archivo
            } else {
                datos.append("img_url", imgUrl.trim());   // o la URL escrita
            }

            await api.post("eventos/crear", datos);

            onCreada();
            onCerrar();

        } catch (err) {
            console.error(err.response?.status, err.response?.data);

            if (err.response?.status === 413) {
                setError(`La imagen no puede pesar más de ${MAX_MB} MB`);
            } else if (typeof err.response?.data === "string") {
                setError(err.response.data);
            } else {
                setError("No se pudo crear la publicación. Intentá de nuevo.");
            }
        } finally {
            setEnviando(false);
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

                <label className="modalE-campo">
                    <span>Imagen de portada</span>
                    <input type="file" accept="image/*" onChange={elegirArchivo} />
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