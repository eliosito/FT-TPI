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


export async function traerResumen(id) {
  const [ingresos, entradas, rrpps] = await Promise.all([
    traerIngresos(id),
    traerEntradas(id),
    traerRRPP(id),
  ]);

  return {
    ...(ingresos[0] ?? ingresos),
    ...(entradas[0] ?? entradas),
    ...(rrpps[0] ?? rrpps),
  };
}

export async function traerEntradasOrg(idOrg) {
    const respuesta = await api.get(`/controlPanel/entradas/${idOrg}/eventos`);
    return respuesta.data;
}