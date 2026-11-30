import { useEffect } from "react";
import { Link } from "wouter";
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

    useEffect(() => {
        function cerrarConEscape(event) {
            if (event.key === "Escape") onClose();
        }

        window.addEventListener("keydown", cerrarConEscape);
        return () => window.removeEventListener("keydown", cerrarConEscape);
    }, [onClose]);

    return (
        <div className="detalle-publicacion-fondo" onClick={onClose}>
            <section
                className="detalle-publicacion"
                role="dialog"
                aria-modal="true"
                aria-label={titulo || "Detalle de publicación"}
                onClick={(event) => event.stopPropagation()}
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
        </div>
    );
}
