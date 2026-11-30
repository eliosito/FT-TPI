import { useState } from "react";
import api from "../../api"
import { LuSend } from "react-icons/lu";
import "./ModalCrearPublicacion.css";

export default function ModalCrearPublicacion({ idOrg, onCerrar }) {
    const [titulo, setTitulo] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [imgUrl, setImgUrl] = useState("");

    const fechaActual = new Date().toLocaleDateString("es-AR");

    async function enviar(e) {
        e.preventDefault();
        try {
            await api.post(`publicaciones/crear`, {
                titulo,
                descripcion,
                img_url: imgUrl,
                organizador_id: idOrg,
                activo: 1,
            });
            window.location.reload();
        } catch (err) {
            console.error(err.response?.status, err.response?.data);
        }
    }

    return (
        <div className="modalP-fondo" onClick={onCerrar}>
            <form className="modalP-caja" onClick={(e) => e.stopPropagation()} onSubmit={enviar}>

                <div className="modalP-header">
                    <div className="modalP-icono"><LuSend /></div>
                    <div>
                        <h3>Crear Publicacion</h3>
                        <p>Completa los datos para la publicacion</p>
                    </div>
                </div>

                <label className="modalP-campo">
                    <span>Titulo de la publicion</span>
                    <input
                        placeholder="Ej. VIENE EL PEPE"
                        value={titulo}
                        onChange={(e) => setTitulo(e.target.value)}
                        required
                    />
                </label>

                <label className="modalP-campo">
                    <span>Contenido del Post</span>
                    <textarea
                        placeholder="..."
                        value={descripcion}
                        onChange={(e) => setDescripcion(e.target.value)}
                    />
                </label>

                <label className="modalP-campo">
                    <span>Imagen de post</span>
                    <input
                        placeholder="URL de la imagen"
                        value={imgUrl}
                        onChange={(e) => setImgUrl(e.target.value)}
                        required
                    />
                </label>

                <div className="modalP-footer">
                    <span className="modalP-fecha">Fecha Actual: {fechaActual}</span>
                    <div className="modalP-botones">
                        <button type="button" className="modalP-cancelar" onClick={onCerrar}>Cancelar</button>
                        <button type="submit" className="modalP-enviar">Publicacion</button>
                    </div>
                </div>

            </form>
        </div>
    );
}