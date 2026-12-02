import api from "../api";

export async function traerEntradasEvento(idEvento) {
    const respuesta = await api.get(`/eventos/${idEvento}/entradas`);
    return respuesta.data
    
}