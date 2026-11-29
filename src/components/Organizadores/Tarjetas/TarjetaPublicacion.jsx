import "./TarjetaPublicacion.css";
import React from "react";

export default function TarjetaPublicacion({ titulo, descripcion, img_url, fecha_creacion }) {
    return (
        <article className="tarjetaClub-Publi">

            <div className="tarjetaPubli-imagen">
                <img src={img_url} alt={`Flyer de ${titulo}`} />
            </div>

            <div className="tarjetaPubli-info"> 
                <h3 className="tarjetaPubli-titulo">{titulo}</h3>
                <p className="tarjetaPubli-descripcion">{descripcion}</p>
                <p className="tarjetaPubli-fecha">{fecha_creacion}</p>
            </div>

        </article>
    );
}