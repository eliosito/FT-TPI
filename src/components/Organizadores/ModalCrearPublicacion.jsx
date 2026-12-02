import { useState } from "react";
import api from "../../api";
import Modal from "../Modal";
import { LuSend } from "react-icons/lu";
import "./ModalCrearPublicacion.css";

export default function ModalCrearPublicacion({ idOrg, onCerrar, onCreada }) {
    const [titulo, setTitulo] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [imgUrl, setImgUrl] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState("");

    const fechaActual = new Date().toLocaleDateString("es-AR");

    async function enviar(e) {
        e.preventDefault();
        setEnviando(true);
        setError("");
        try {
            await api.post("publicaciones/crear", {
                titulo: titulo.trim(),
                descripcion: descripcion.trim(),
                img_url: imgUrl.trim(),
                organizador_id: idOrg,
                activo: 1,
            });
            onCreada();
            onCerrar();
            
        } catch (err) {
            console.error(err.response?.status, err.response?.data);
            setError("No se pudo crear la publicación. Intentá de nuevo.");
        } finally {
            setEnviando(false);
        }
    }

    return (
        <Modal abierto={true} onCerrar={onCerrar} variante="priv">
            <form className="modalP-form" onSubmit={enviar}>

                <div className="modalP-header">
                    <div className="modalP-icono"><LuSend /></div>
                    <div>
                        <h3>Crear publicación</h3>
                        <p>Completá los datos para la publicación</p>
                    </div>
                </div>

                <label className="modalP-campo">
                    <span>Título de la publicación</span>
                    <input
                        placeholder="Ej. VIENE EL PEPE"
                        value={titulo}
                        onChange={(e) => setTitulo(e.target.value)}
                        required
                    />
                </label>

                <label className="modalP-campo">
                    <span>Contenido del post</span>
                    <textarea
                        placeholder="¿Qué querés contar?"
                        value={descripcion}
                        onChange={(e) => setDescripcion(e.target.value)}
                    />
                </label>

                <label className="modalP-campo">
                    <span>Imagen del post</span>
                    <input
                        type="url"
                        placeholder="URL de la imagen"
                        value={imgUrl}
                        onChange={(e) => setImgUrl(e.target.value)}
                    />
                </label>

                {error && <p className="modalP-error">{error}</p>}

                <div className="modalP-footer">
                    <span className="modalP-fecha">Fecha actual: {fechaActual}</span>
                    <div className="modalP-botones">
                        <button type="button" className="modalP-cancelar" onClick={onCerrar}>
                            Cancelar
                        </button>
                        <button type="submit" className="modalP-enviar" disabled={enviando}>
                            {enviando ? "Publicando..." : "Publicar"}
                        </button>
                    </div>
                </div>

            </form>
        </Modal>
    );
}