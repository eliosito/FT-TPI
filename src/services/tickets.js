import api from "../api.js";

export async function traerMisTickets() {
    const respuesta = await api.get("/tickets/mias");
    return respuesta.data;
}