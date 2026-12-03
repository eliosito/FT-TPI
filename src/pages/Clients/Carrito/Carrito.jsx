import { useState } from "react";
import { Link } from "wouter";
import { useCarrito } from "../../../context/CartContext";
import "./Carrito.css";

import CompraCompletada from "../../../secciones/Clients/CompraCompletada";
import { comprarEntradas } from "../../../services/compras";

export default function Carrito() {
    const { carrito, cambiarCantidad, quitarDelCarrito, vaciarCarrito } = useCarrito();
    const [metodoPagoId, setMetodoPagoId] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [errorCompra, setErrorCompra] = useState("");
    const [compraCompletada, setCompraCompletada] = useState(null);


    const metodosPago = [
        { id: 1, nombre: "Pago con tarjeta" },
        { id: 2, nombre: "Pago con débito" },
        { id: 3, nombre: "Mercado Crédito" },
    ];
    const total = carrito.reduce(
        (suma, item) => suma + item.precio * item.cantidad,
        0
    );

    async function comprar() {
        if (!metodoPagoId) {
            setErrorCompra("Seleccioná un método de pago.");
            return;
        }

        if (carrito.length === 0) {
            setErrorCompra("Tu carrito está vacío.");
            return;
        }

        setEnviando(true);
        setErrorCompra("");

        try {
            const items = carrito.map((item) => ({
                entrada_id: item.entrada_id,
                cantidad: item.cantidad,
            }));

            const resultado = await comprarEntradas({
                metodoPagoId,
                items,
            });

            setCompraCompletada(resultado);
            vaciarCarrito();
        } catch (error) {
            console.error(error.response?.status, error.response?.data);

            setErrorCompra(
                typeof error.response?.data === "string"
                    ? error.response.data
                    : "No se pudo completar la compra."
            );
        } finally {
            setEnviando(false);
        }
    }

        if (compraCompletada) {
        return <CompraCompletada compra={compraCompletada} />;
    }


    return (
        <main className="carrito-pagina">
            <section className="carrito-lista">
                <h1>Mi carrito</h1>

                {carrito.length === 0 ? (
                    <>
                        <p>Tu carrito está vacío.</p>
                        <Link href="/publico/">Seguir comprando</Link>
                    </>
                ) : (
                    <>
                        {carrito.map((item) => (
                            <article
                                className="carrito-item"
                                key={item.entrada_id}
                            >
                                <img
                                    src={item.imagenEvento || "/placeholder.png"}
                                    alt={item.nombreEvento}
                                />

                                <div className="carrito-item-evento">
                                    <strong>{item.nombreEvento}</strong>
                                    <span>{item.lugarEvento}</span>
                                    <span>{item.fechaEvento}</span>
                                    <span>{item.nombreEntrada}</span>
                                </div>

                                <div className="carrito-item-controles">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            quitarDelCarrito(item.entrada_id)
                                        }
                                    >
                                        Eliminar
                                    </button>

                                    <label>
                                        Entradas
                                        <input
                                            type="number"
                                            min="1"
                                            max={item.stock}
                                            value={item.cantidad}
                                            onChange={(e) =>
                                                cambiarCantidad(
                                                    item.entrada_id,
                                                    e.target.value
                                                )
                                            }
                                        />
                                    </label>

                                    <strong>
                                        TOTAL{" "}
                                        {(item.precio * item.cantidad)
                                            .toLocaleString("es-AR")} $
                                    </strong>
                                </div>
                            </article>
                        ))}

                        <Link className="carrito-seguir" href="/publico/">
                            Seguir comprando
                        </Link>
                    </>
                )}
            </section>

            <aside className="carrito-pago">
                <h2>Selecciona tu forma de pago</h2>

                {metodosPago.map((metodo) => (
                    <label key={metodo.id}>
                        <input
                            type="radio"
                            name="metodoPago"
                            value={metodo.id}
                            checked={metodoPagoId === metodo.id}
                            onChange={() => setMetodoPagoId(metodo.id)}
                        />
                        {metodo.nombre}
                    </label>
                ))}

                <p className="carrito-total">
                    TOTAL
                    <strong>{total.toLocaleString("es-AR")} $</strong>
                </p>

                <button
                    type="button"
                    onClick={comprar}
                    disabled={
                        enviando ||
                        carrito.length === 0 ||
                        metodoPagoId === null
                    }
                >
                    {enviando ? "Comprando..." : "Comprar"}
                </button>
                

                <small>La compra y el pago todavía no están conectados.</small>
            </aside>

            
        </main>
        
    );

    
}