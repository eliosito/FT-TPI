import { useState } from "react";

export default function NuevaVenta({ entradas, onCompletarVenta }) {
    const [cantidades, setCantidades] = useState({});
    const [metodoPagoId, setMetodoPagoId] = useState(4);
    const [error, setError] = useState("");
    const [procesando, setProcesando] = useState(false);

    function cambiarCantidad(entrada, valor) {
        const cantidad = Math.max(
            0,
            Math.min(Number(valor) || 0, Number(entrada.cantidad))
        );

        setCantidades((actuales) => ({
            ...actuales,
            [entrada.id_entrada]: cantidad,
        }));
    }

    async function enviarVenta(e) {
        e.preventDefault();
        setError("");

        const items = entradas
            .filter((entrada) => cantidades[entrada.id_entrada] > 0)
            .map((entrada) => ({
                entrada_id: entrada.id_entrada,
                cantidad: cantidades[entrada.id_entrada],
            }));

        if (items.length === 0) {
            setError("Selecciona al menos una entrada.");
            return;
        }

        try {
            setProcesando(true);
            await onCompletarVenta(metodoPagoId, items);
            setCantidades({});
        } catch (err) {
            setError(err.message || "No se pudo registrar la venta.");
        } finally {
            setProcesando(false);
        }
    }

    const total = entradas.reduce((suma, entrada) => {
        const cantidad = Number(cantidades[entrada.id_entrada]) || 0;
        return suma + Number(entrada.precio) * cantidad;
    }, 0);

    return (
        <form className="caja-panel caja-nueva-venta" onSubmit={enviarVenta}>
            <h2>Nueva venta en entrada</h2>

            {entradas.map((entrada) => (
                <label className="caja-entrada-opcion" key={entrada.id_entrada}>
                    <span>
                        {entrada.nombre} · {Number(entrada.precio).toLocaleString("es-AR")} $
                        <small>Disponibles: {entrada.cantidad}</small>
                    </span>
                    <input
                        type="number"
                        min="0"
                        max={entrada.cantidad}
                        value={cantidades[entrada.id_entrada] || 0}
                        onChange={(e) => cambiarCantidad(entrada, e.target.value)}
                    />
                </label>
            ))}

            <p className="caja-total">
                Total: {total.toLocaleString("es-AR")} $
            </p>

            <div className="caja-metodos">
                <button
                    type="button"
                    className={metodoPagoId === 4 ? "seleccionado" : ""}
                    onClick={() => setMetodoPagoId(4)}
                >
                    PostNet
                </button>
                <button
                    type="button"
                    className={metodoPagoId === 5 ? "seleccionado" : ""}
                    onClick={() => setMetodoPagoId(5)}
                >
                    Efectivo
                </button>
            </div>

            {error && <p className="caja-error">{error}</p>}

            <button className="caja-confirmar" type="submit" disabled={procesando}>
                {procesando ? "Guardando..." : "Completar pago"}
            </button>
        </form>
    );
}