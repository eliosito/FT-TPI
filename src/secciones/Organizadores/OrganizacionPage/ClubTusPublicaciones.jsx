import "./ClubTusPublicaciones.css"
import TarjetaPublicacion from "../../../components/Organizadores/Tarjetas/TarjetaPublicacion";
import { useState, useEffect } from "react";
import { traerPublicacionesOrg } from "../../../services/publicacionesOrg";
import ModalCrearPublicacion from "../../../components/Organizadores/ModalCrearPublicacion";


function ClubTusPublicaciones({ idOrg }) {
    const [modalAbierto, setModalAbierto] = useState(false);
    const [publicaciones, setPublicaciones] = useState([]);
    const [error, setError] = useState(null);
    const [editando, setEditando] = useState(null);


    async function cargar() {
        try {
            const data = await traerPublicacionesOrg(idOrg);
            setPublicaciones(data);
            setError(null);
        } catch (err) {
            console.error(err.response?.status, err.response?.data);
            setError("No se pudieron cargar las publicaciones");
        }
    }

    useEffect(() => {
        cargar()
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
                        descripcion={publicacion.descripcion}
                        imagen={publicacion.img_url}
                        fecha_creacion={publicacion.fecha_creacion}
                        onEditar={() => {
                            setEditando(publicacion);
                            setModalAbierto(true);
                        }}
                    />
                ))}
            </div>

            {modalAbierto && (
                <ModalCrearPublicacion
                    idOrg={idOrg}
                    publicacion={editando}
                    onCerrar={() => {
                        setModalAbierto(false);
                        setEditando(null);
                    }}
                    onCreada={cargar}
                />
            )}
        </section>
    );
}

export default ClubTusPublicaciones;