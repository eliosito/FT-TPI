import { useState } from "react";
import DetallePublicacion from "../../Clients/Tarjetas/DetallePublicacion";
import "./TarjetaPublicacion.css";

export default function TarjetaPublicacion({ titulo, descripcion, imagen, fecha, nombreOrganizacion, fotoOrganizacion, organizador_id, onEditar }) {
    const [mostrarDetalle, setMostrarDetalle] = useState(false);

    const publicacion = { titulo, descripcion, imagen, fecha, nombreOrganizacion, fotoOrganizacion, organizador_id };

    const tarjeta = (
        <button
            type="button"
            className="tarjeta-publicacion"
            onClick={() => setMostrarDetalle(true)}
            aria-label={`Ver publicación${titulo ? `: ${titulo}` : ""}`}
        >
            <img
                className="tarjetaP-imagen"
                src={imagen}
                alt={titulo || "Imagen de la publicación"}
            />

            {nombreOrganizacion && (
                <span className="tarjetaP-Organizacion">
                    {fotoOrganizacion && (
                        <img className="tarjetaP-logo" src={fotoOrganizacion} alt="" />
                    )}
                    <span className="tarjetaP-orgNombre">{nombreOrganizacion}</span>
                </span>
            )}
        </button>
    );

    return (
        <>
            {onEditar ? (
                <div className="tarjetaP-contenedor">
                    {tarjeta}
                    <button type="button" className="tarjetaP-editar" onClick={onEditar}>
                        Editar
                    </button>
                </div>
            ) : tarjeta}

            {mostrarDetalle && (
                <DetallePublicacion
                    publicacion={publicacion}
                    onClose={() => setMostrarDetalle(false)}
                />
            )}
        </>
    );
}