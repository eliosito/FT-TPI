import { useState } from "react";
import api from "../../api";
import Modal from "../Modal";
import { LuSend } from "react-icons/lu";
import "./ModalCrearPublicacion.css";

export default function ModalCrearPublicacion({ idOrg, publicacion, onCerrar, onCreada }) {
    const editando = Boolean(publicacion);

    const [titulo, setTitulo] = useState(publicacion?.titulo ?? "");
    const [descripcion, setDescripcion] = useState(publicacion?.descripcion ?? "");
    const [imgUrl, setImgUrl] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState("");
    const [archivo, setArchivo] = useState(null)

    const fechaActual = new Date().toLocaleDateString("es-AR");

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
            datos.append("titulo", titulo.trim());
            datos.append("descripcion", descripcion.trim());
            datos.append("organizacion_id", idOrg);

            if (archivo) {
                datos.append("imagen", archivo);          // el archivo
            } else {
                datos.append("img_url", imgUrl.trim());   // o la URL escrita
            }

            if (editando) {
                await api.put(`publicaciones/${publicacion.id_publicacion}`, datos);
            } else {
                datos.append("activo", 1);
                await api.post("publicaciones/crear", datos);
            }

            onCreada?.();
            onCerrar();
        } catch (err) {
            console.error(err.response?.status, err.response?.data);

            if (err.response?.status === 413) {
                setError(`La imagen no puede pesar más de ${MAX_MB} MB`);
            } else if (typeof err.response?.data === "string") {
                setError(err.response.data);
            } else {
                setError("No se pudo guardar la publicación. Intentá de nuevo.");
            }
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
                        <h3>{editando ? "Editar publicación" : "Crear publicación"}</h3>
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

                {editando && publicacion.img_url && (
                    <div>
                        <img src={publicacion.img_url} alt="Imagen actual" style={{ maxWidth: 120 }} />
                        <p>Dejá los campos de imagen vacíos para conservarla.</p>
                    </div>
                )}

                <label className="modalP-campo">
                    <span>Imagen del post</span>
                    <input type="file" accept="image/*" onChange={elegirArchivo} />
                </label>

                <label className="modalP-campo">
                    <span>O pegá la URL de una imagen</span>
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
                            {enviando ? "Guardando..." : editando ? "Guardar cambios" : "Publicar"}
                        </button>
                    </div>
                </div>

            </form>
        </Modal>
    );
}