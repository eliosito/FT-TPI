import "./ClubTusPublicaciones.css"
import TarjetaEvento from "../../../components/Clients/Tarjetas/TarjetaEvento";
import { useState, useEffect } from "react";
import { traerEventosOrg } from "../../../services/eventosOrg";
function ClubTusEventos({ idOrg }) {
    const [eventos, setEventos] = useState([]);
    const [error, setError] = useState(null);
    
    useEffect(() => {
        traerEventosOrg(idOrg)
        .then((data) => {
            setEventos(data);
        })
        .catch((error) => {
            console.error(error.response?.status, error.response?.data);
            setError("No se pudieron cargar los eventos");
        });
    }, [idOrg]);

    return (
        <section className="ClubTusPublicaciones">

            <div className="ClubPubli-header">
                <h2>Tus Eventos.</h2>
            </div>

            {error && <p className="ClubPublierror-mensaje">{error}</p>}

            <div className="ClubPubli-grid">
                {eventos.map((evento) => (
                    <TarjetaEvento
                        key={evento.id_evento}
                        nombre={evento.nombre}
                        imagen={evento.imagen}
                        lugar={evento.lugar}
                        fecha={evento.fecha}
                        hora={evento.hora}
                        agotado={evento.capacidad}

                        
                    />
                ))}
            </div>

        </section>
    );
}

export default ClubTusEventos;