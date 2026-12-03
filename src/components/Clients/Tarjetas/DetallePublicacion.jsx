import { Link } from "wouter";
import Modal from "../../Modal";   // ajustá la ruta si Modal.jsx está en otro lado
import "./DetallePublicacion.css";

export default function DetallePublicacion({ publicacion, onClose }) {
    const {
        titulo,
        descripcion,
        imagen,
        fecha,
        nombreOrganizacion,
        fotoOrganizacion,
        organizador_id,
    } = publicacion;

    return (
        <Modal abierto={true} onCerrar={onClose}>
            <section
                className="detalle-publicacion"
                aria-label={titulo || "Detalle de publicación"}
            >
                <div className="detalle-publicacion-imagen">
                    {imagen && <img src={imagen} alt={titulo || "Publicación"} />}
                </div>

                <div className="detalle-publicacion-info">
                    <button
                        type="button"
                        className="detalle-publicacion-cerrar"
                        onClick={onClose}
                        aria-label="Cerrar detalle"
                    >
                        ×
                    </button>

                    {nombreOrganizacion && (
                        organizador_id ? (
                            <Link
                                href={`/publico/organizacion/${organizador_id}`}
                                className="detalle-publicacion-organizacion"
                            >
                                {fotoOrganizacion && (
                                    <img src={fotoOrganizacion} alt="" />
                                )}
                                <span>{nombreOrganizacion}</span>
                                <span className="detalle-publicacion-verificado" aria-label="Verificada">
                                    ✓
                                </span>
                            </Link>
                        ) : (
                            <div className="detalle-publicacion-organizacion">
                                {fotoOrganizacion && (
                                    <img src={fotoOrganizacion} alt="" />
                                )}
                                <span>{nombreOrganizacion}</span>
                            </div>
                        )
                    )}

                    <div className="detalle-publicacion-texto">
                        {titulo && <h2>{titulo}</h2>}
                        <div className="detalle-publicacion-linea" />
                        {descripcion && <p>{descripcion}</p>}
                    </div>

                    {fecha && <time className="detalle-publicacion-fecha">{fecha}</time>}
                </div>
            </section>
        </Modal>
    );
}