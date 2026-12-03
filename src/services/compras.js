import api from "../api";

export async function comprarEntradas({ metodoPagoId, items }) {
    const respuesta = await api.post("/compras", {
        metodopago_id: metodoPagoId,
        items: items.map((item) => ({
            entrada_id: item.entrada_id,
            cantidad: item.cantidad,
        })),
    });

    return respuesta.data;
}