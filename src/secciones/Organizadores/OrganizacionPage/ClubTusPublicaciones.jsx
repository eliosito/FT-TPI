import "./ClubTusPublicaciones.css"
import TarjetaPublicacion from "../../../components/Organizadores/Tarjetas/TarjetaPublicacion";
import { useState, useEffect } from "react";
import { traerPublicacionesOrg } from "../../../services/publicacionesOrg";
import ModalCrearPublicacion from "../../../components/Organizadores/ModalCrearPublicacion";


function ClubTusPublicaciones({ idOrg }) {
    const [modalAbierto, setModalAbierto] = useState(false);
    const [publicaciones, setPublicaciones] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        traerPublicacionesOrg(idOrg)
            .then((data) => {
                setPublicaciones(data);
            })
            .catch((error) => {
                console.error(error.response?.status, error.response?.data);
                setError("No se pudieron cargar los eventos");
            });
    }, [idOrg]);

    return (
        <section className="ClubTusPublicaciones">

            <div className="ClubPubli-header">
                <h2>Tus Publicaciones</h2>
                <button onClick={() => setModalAbierto(true)}>Crear publicación +</button>
            </div>

            {error && <p className="ClubPublierror-mensaje">{error}</p>}

            <div className="ClubPubli-grid">
                {publicaciones.map((publicacion) => (
                    <TarjetaPublicacion
                        key={publicacion.id_publicacion}
                        titulo={publicacion.titulo}
                        img_url={publicacion.img_url}
                        descripcion={publicacion.descripcion}
                        fecha_creacion={publicacion.fecha_creacion}
                    />
                ))}
            </div>

            {modalAbierto && (
                <ModalCrearPublicacion
                    idOrg={idOrg}
                    onCerrar={() => setModalAbierto(false)}
                    onCreada={(nueva) => {
                        setPublicaciones((prev) => [nueva, ...prev]);
                        setModalAbierto(false);
                    }}
                />
            )}
        </section>
    );
}

export default ClubTusPublicaciones;