import api from "../api.js";

export async function traerEventosOrg(id) {
  const respuesta = await api.get(`/eventos/org/${id}`)
  return respuesta.data;
  
}
export async function traerEventosOrgArchivados(idOrg) {
    const respuesta = await api.get(`/eventos/org/${idOrg}/archivados`);
    return respuesta.data;
}

export async function crearEvento(datos) {
    const respuesta = await api.post("/eventos/crear", datos);
    return respuesta.data;
}

export async function crearEntradaEvento(eventoId, entrada) {
    const respuesta = await api.post(
        `/eventos/${eventoId}/entradas`,
        entrada
    );

    return respuesta.data;
}

export async function actualizarEvento(idOrg, idEvento, datos) {
    const respuesta = await api.put(
        `/eventos/org/${idOrg}/${idEvento}`,
        datos
    );

    return respuesta.data;
}