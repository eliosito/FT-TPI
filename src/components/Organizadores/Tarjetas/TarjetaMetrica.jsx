import "./TarjetaMetrica.css";

export default function TarjetaMetrica({ titulo, valor, comparacion, icono }) {
    return (
        <article className="tarjetaMetrica">
            <div className="tarjetaMetrica-top">
                <p className="tarjetaMetrica-titulo">{titulo}</p>
                {icono && <span className="tarjetaMetrica-icono">{icono}</span>}
            </div>

            <h3 className="tarjetaMetrica-valor">{valor}</h3>

            {comparacion && <p className="tarjetaMetrica-comparacion">{comparacion}</p>}
        </article>
    );
}