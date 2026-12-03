import { useState } from "react";
import { Link } from "wouter";
import { useCarrito } from "../../../context/CartContext";
import "./Carrito.css";

export default function Carrito() {
    const { carrito, cambiarCantidad, quitarDelCarrito } = useCarrito();
    const [formaPago, setFormaPago] = useState("");

    const total = carrito.reduce(
        (suma, item) => suma + item.precio * item.cantidad,
        0
    );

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

                <label>
                    <input
                        type="radio"
                        name="formaPago"
                        value="tarjeta"
                        checked={formaPago === "tarjeta"}
                        onChange={(e) => setFormaPago(e.target.value)}
                    />
                    Pago con crédito / débito
                </label>

                <label>
                    <input
                        type="radio"
                        name="formaPago"
                        value="cuotas"
                        checked={formaPago === "cuotas"}
                        onChange={(e) => setFormaPago(e.target.value)}
                    />
                    Pago en cuotas
                </label>

                <label>
                    <input
                        type="radio"
                        name="formaPago"
                        value="mercado-credito"
                        checked={formaPago === "mercado-credito"}
                        onChange={(e) => setFormaPago(e.target.value)}
                    />
                    Mercado Crédito
                </label>

                <p className="carrito-total">
                    TOTAL
                    <strong>{total.toLocaleString("es-AR")} $</strong>
                </p>

                <button
                    type="button"
                    disabled={!formaPago || carrito.length === 0}
                    title="La integración de pago se agregará después"
                >
                    Continuar
                </button>

                <small>La compra y el pago todavía no están conectados.</small>
            </aside>
        </main>
    );
}