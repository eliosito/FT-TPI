import api from "../api.js";

export async function traerGestionEvento(eventoId) {
    const respuesta = await api.get(`/tickets/evento/${eventoId}/gestion`);
    return respuesta.data;
}

export async function venderEnCaja(eventoId, metodoPagoId, items) {
    const respuesta = await api.post(`/compras/caja/${eventoId}`, {
        metodopago_id: metodoPagoId,
        items: items.map((item) => ({
            entrada_id: item.entrada_id,
            cantidad: item.cantidad,
        })),
    });

    return respuesta.data;
}

export async function validarCodigoTicket(eventoId, codigo) {
    const respuesta = await api.patch(`/tickets/evento/${eventoId}/validar`, {
        codigo,
    });

    return respuesta.data;
}