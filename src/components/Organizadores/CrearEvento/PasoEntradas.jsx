import { LuPlus, LuTrash2 } from "react-icons/lu";

function formatearPrecio(precio) {
    return `$${Number(precio).toLocaleString("es-AR")}`;
}

export default function PasoEntradas({
    entradas,
    nueva,
    cambiarNueva,
    agregarEntrada,
    quitarEntrada,
    teclaNueva,
    errorEntrada,
    capacidad,
    totalEntradas,
}) {
    return (
        <>
            <h4 className="modalE-subtitulo">Tipos de entrada</h4>

            <div className="modalE-lista">
                {entradas.length === 0 && (
                    <p className="modalE-vacio">
                        Todavía no agregaste entradas
                    </p>
                )}

                {entradas.map((entrada) => (
                    <div className="modalE-entrada" key={entrada.id}>
                        <div className="modalE-entrada-info">
                            <strong>{entrada.nombre}</strong>

                            {entrada.descripcion_corta && (
                                <small>{entrada.descripcion_corta}</small>
                            )}

                            <small>
                                Cantidad: {entrada.cantidad.toLocaleString("es-AR")}
                            </small>
                        </div>

                        <span className="modalE-entrada-precio">
                            {formatearPrecio(entrada.precio)}
                        </span>

                        <button
                            type="button"
                            className="modalE-quitar"
                            onClick={() => quitarEntrada(entrada.id)}
                            aria-label={`Quitar ${entrada.nombre}`}
                        >
                            <LuTrash2 />
                        </button>
                    </div>
                ))}
            </div>

            <p className="modalE-resumen">
                Entradas asignadas:{" "}
                {totalEntradas.toLocaleString("es-AR")} de{" "}
                {Number(capacidad).toLocaleString("es-AR")}
            </p>

            <div className="modalE-nueva" onKeyDown={teclaNueva}>
                <h4 className="modalE-subtitulo">Agrega entrada</h4>

                <div className="modalE-fila">
                    <label className="modalE-campo">
                        <span>Nombre</span>
                        <input
                            placeholder="Ej. VIP"
                            value={nueva.nombre}
                            onChange={cambiarNueva("nombre")}
                        />
                    </label>

                    <label className="modalE-campo">
                        <span>
                            Descripción corta
                            <em className="modalE-contador">
                                {nueva.descripcion_corta.length}/50
                            </em>
                        </span>
                        <input
                            placeholder="Ej. Acceso exclusivo"
                            maxLength={50}
                            value={nueva.descripcion_corta}
                            onChange={cambiarNueva("descripcion_corta")}
                        />
                    </label>
                </div>

                <div className="modalE-fila modalE-fila--fin">
                    <label className="modalE-campo">
                        <span>Precio ($)</span>
                        <input
                            type="number"
                            min="0"
                            step="1"
                            placeholder="10000"
                            value={nueva.precio}
                            onChange={cambiarNueva("precio")}
                        />
                    </label>

                    <label className="modalE-campo">
                        <span>Número de entradas</span>
                        <input
                            type="number"
                            min="1"
                            step="1"
                            placeholder="200"
                            value={nueva.cantidad}
                            onChange={cambiarNueva("cantidad")}
                        />
                    </label>

                    <button
                        type="button"
                        className="modalE-agregar"
                        onClick={agregarEntrada}
                        aria-label="Agregar entrada"
                    >
                        <LuPlus />
                    </button>
                </div>

                {errorEntrada && (
                    <p className="modalE-error">{errorEntrada}</p>
                )}
            </div>
        </>
    );
}