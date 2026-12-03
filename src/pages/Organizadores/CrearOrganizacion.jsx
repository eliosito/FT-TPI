import { useState } from "react";
import { useLocation } from "wouter";
import api from "../../api";
import "./CrearOrganizacion.css";

export default function CrearOrganizacion() {
  const [, navigate] = useLocation();
  const [nombre, setNombre] = useState("");
  const [ubicacion, setUbicacion] = useState("");
  const [portada, setPortada] = useState(null);
  const [vistaPrevia, setVistaPrevia] = useState(null);
  const [error, setError] = useState(null);

  function elegirImagen(e) {
    const archivo = e.target.files[0];
    if (!archivo) return;

    if (!archivo.type.startsWith("image/")) {
      setError("El archivo tiene que ser una imagen");
      return;
    }

    setError(null);
    setPortada(archivo);
    setVistaPrevia(URL.createObjectURL(archivo));
  }

  async function enviar(e) {
    e.preventDefault();
    setError(null);

    try {
      const datos = new FormData();
      datos.append("nombre", nombre);
      datos.append("ubicacion", ubicacion);
      if (portada) datos.append("portada", portada);

      const res = await api.post("org/crear", datos);
      navigate(`/privado/organizacion/${res.data.id_organizacion}`);
    } catch (err) {
      console.error("ERROR:", err.message, err);
      console.error(err.response?.status, err.response?.data, err.message);
      if (err.response?.status === 409) {
        setError("Ya sos dueño de una organización");
      } else {
        setError("No se pudo crear la organización");
      }
    }
  }

  return (
    <main className="crearOrg">
      <form className="crearOrg-form" onSubmit={enviar}>
        <h1>Crear organización</h1>

        <label>
          <span>Nombre</span>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
        </label>

        <label>
          <span>Ubicación</span>
          <input value={ubicacion} onChange={(e) => setUbicacion(e.target.value)} required />
        </label>

        <label className="crearOrg-imagen">
          <span>Portada</span>
          <input type="file" accept="image/*" onChange={elegirImagen} />
          {vistaPrevia && <img src={vistaPrevia} alt="Vista previa de la portada" />}
        </label>

        {error && <p className="crearOrg-error">{error}</p>}

        <button type="submit">Crear</button>
      </form>
    </main>
  );
}