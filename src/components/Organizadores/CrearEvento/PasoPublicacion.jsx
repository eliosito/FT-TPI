import { LuCalendar, LuClock, LuMapPin } from "react-icons/lu";

function formatearPrecio(precio) {
    return `$${Number(precio).toLocaleString("es-AR")}`;
}

export default function PasoPublicacion({
    nombre,
    descripcion,
    vistaPortada,
    fechaObj,
    hora,
    lugar,
    entradas,
}) {
    return (
        <>
            <h4 className="modalE-subtitulo">Vista previa</h4>

            <div className="modalE-preview">
                {vistaPortada && (
                    <img
                        className="modalE-preview-img"
                        src={vistaPortada}
                        alt="Portada del evento"
                    />
                )}

                <div className="modalE-preview-cuerpo">
                    <div className="modalE-preview-cabecera">
                        {fechaObj && (
                            <div className="modalE-preview-fecha">
                                <strong>{fechaObj.getDate()}</strong>
                                <span>
                                    {fechaObj
                                        .toLocaleDateString("es-AR", { month: "short" })
                                        .replace(".", "")}
                                </span>
                            </div>
                        )}

                        <h4 className="modalE-preview-titulo">{nombre}</h4>
                    </div>

                    <div className="modalE-preview-meta">
                        {fechaObj && (
                            <span>
                                <LuCalendar />
                                {fechaObj.toLocaleDateString("es-AR", {
                                    weekday: "long",
                                    day: "numeric",
                                    month: "long",
                                })}
                            </span>
                        )}

                        <span><LuClock /> {hora} hs</span>
                        <span><LuMapPin /> {lugar}</span>
                    </div>

                    {descripcion.trim() && (
                        <p className="modalE-preview-desc">{descripcion}</p>
                    )}

                    <table className="modalE-tabla">
                        <thead>
                            <tr>
                                <th>Tipo de Entrada</th>
                                <th>Precio</th>
                                <th>Cantidad</th>
                            </tr>
                        </thead>
                        <tbody>
                            {entradas.map((entrada) => (
                                <tr key={entrada.id}>
                                    <td>{entrada.nombre}</td>
                                    <td>{formatearPrecio(entrada.precio)}</td>
                                    <td>{entrada.cantidad.toLocaleString("es-AR")}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}