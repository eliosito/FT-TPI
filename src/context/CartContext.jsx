import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);

function leerCarritoGuardado() {
    try {
        return JSON.parse(localStorage.getItem("carrito") || "[]");
    } catch {
        return [];
    }
}

export function CartProvider({ children }) {
    const [carrito, setCarrito] = useState(leerCarritoGuardado);

    useEffect(() => {
        localStorage.setItem("carrito", JSON.stringify(carrito));
    }, [carrito]);

    function agregarAlCarrito(seleccion) {
        setCarrito((actual) => {
            const actualizado = [...actual];

            seleccion.forEach((item) => {
                const existente = actualizado.find( // si es una entrada que ya esta en el carrito se suma nomas
                    (producto) => producto.entrada_id === item.entrada_id
                );

                if (existente) {
                    existente.cantidad = Math.min(
                        existente.cantidad + item.cantidad,
                        item.stock
                    );
                } else {
                    actualizado.push(item);
                }
            });

            return actualizado;
        });
    }

    function cambiarCantidad(entradaId, cantidadNueva) {
        setCarrito((actual) =>
            actual
                .map((item) =>
                    item.entrada_id === entradaId
                        ? {
                              ...item,
                              cantidad: Math.min(
                                  Math.max(Number(cantidadNueva) || 0, 0),
                                  item.stock
                              ),
                          }
                        : item
                )
                .filter((item) => item.cantidad > 0)
        );
    }

    function quitarDelCarrito(entradaId) {
        setCarrito((actual) =>
            actual.filter((item) => item.entrada_id !== entradaId)
        );
    }

    function vaciarCarrito() {
    setCarrito([]);
}

    return (
        <CartContext.Provider
            value={{
                carrito,
                agregarAlCarrito,
                cambiarCantidad,
                quitarDelCarrito,
                vaciarCarrito,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCarrito() {
    return useContext(CartContext);
}