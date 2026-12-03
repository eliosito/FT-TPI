import api from "../api.js";


export async function traerMisOrgs() {
  const respuesta = await api.get(`/org/user`);
  return respuesta.data;
  
}

export async function traerMisOrgs2() {
  const respuesta = await api.get(`/org/mias`);
  return respuesta.data;
  
}

export async function traerOrgMia(id) {
  const respuesta = await api.get(`/org/mias/${id}`);
  return respuesta.data;
}

export async function traerMiembros(organizacionId) {
    const respuesta = await api.get(`/org/${organizacionId}/miembros`);
    return respuesta.data;
}

export async function agregarMiembro(organizacionId, datos) {
    const respuesta = await api.post(`/org/${organizacionId}/miembros`, datos);
    return respuesta.data;
}

export async function actualizarOrganizacion(id, datos) {
    const respuesta = await api.put(`/org/mias/${id}`, datos);
    return respuesta.data;
}