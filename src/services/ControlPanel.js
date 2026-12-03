import api from "../api.js";

export async function traerIngresos(id) {
  const respuesta = await api.get(`/controlPanel/recaudado/${id}`)
  return respuesta.data;
  
}

export async function traerEntradas(id) {
  const respuesta = await api.get(`/controlPanel/entradas/${id}`)
  return respuesta.data;
  
}

export async function traerRRPP(id) {
  const respuesta = await api.get(`/controlPanel/RRPP/${id}`)
  return respuesta.data;
  
}

export async function traerEntradasOrg(idOrg) {
  const respuesta = await api.get(`/controlPanel/entradas/${idOrg}/eventos`);
  return respuesta.data;
}

export async function traerTotalEventos(idOrg) {
    const respuesta = await api.get(`eventos/count/${idOrg}`);
    return respuesta.data.total_eventos;
}

export async function traerResumen(id) {
  const [ingresos, entradas, rrpps, totalEventos] = await Promise.all([
    traerIngresos(id),
    traerEntradas(id),
    traerRRPP(id),
    traerTotalEventos(id),
  ]);

  return {
    ...(ingresos[0] ?? ingresos),
    ...(entradas[0] ?? entradas),
    ...(rrpps[0] ?? rrpps),
    total_eventos: totalEventos,
  };
}