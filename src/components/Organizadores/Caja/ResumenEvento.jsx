export default function ResumenEvento({ evento, resumen }) {
    return (
        <>
            <section className="caja-panel caja-evento">
                <img
                    src={evento.imagen || "/placeholder.png"}
                    alt={evento.nombre}
                />

                <div>
                    <h2>{evento.nombre}</h2>
                    <p>{evento.lugar} · {evento.hora?.slice(0, 5)}</p>
                    <p>{resumen.vendidas} vendidas de {evento.capacidad}</p>
                </div>
            </section>

            <section className="caja-panel caja-resumen">
                <h2>Resumen del evento</h2>

                <div className="caja-metricas">
                    <p>Vendidas<strong>{resumen.vendidas}</strong></p>
                    <p>Disponibles<strong>{resumen.disponibles}</strong></p>
                    <p>Utilizadas<strong>{resumen.utilizadas}</strong></p>
                    <p>Canceladas<strong>{resumen.canceladas}</strong></p>
                </div>
            </section>

            <section className="caja-panel caja-ingresos">
                <h2>Caja</h2>
                <p>
                    Total de ingresos:
                    <strong>{resumen.ingresos.toLocaleString("es-AR")} $</strong>
                </p>
            </section>
        </>
    );
}