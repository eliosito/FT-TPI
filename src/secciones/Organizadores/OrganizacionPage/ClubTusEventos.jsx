import "./ClubTusPublicaciones.css"
import TarjetaEvento from "../../../components/Clients/Tarjetas/TarjetaEvento";
import { useState, useEffect } from "react";
import { traerEventosOrg } from "../../../services/eventosOrg";
import ModalCrearEvento from "../../../components/Organizadores/ModalCrearEvento";


function ClubTusEventos({ idOrg }) {
    const [modalAbierto, setModalAbierto] = useState(false);
    const [eventos, setEventos] = useState([]);
    const [error, setError] = useState(null);


    async function cargar() {
        try {
            const data = await traerEventosOrg(idOrg);
            setEventos(data);
            setError(null);
        } catch (err) {
            console.error(err.response?.status, err.response?.data);
            setError("No se pudieron cargar los eventos");
        }
    }

    useEffect(() => {
        cargar();
    }, [idOrg]);

    return (
        <section className="ClubTusPublicaciones">

            <div className="ClubPubli-header">
                <h2>Tus Eventos.</h2>
                <button onClick={() => setModalAbierto(true)}>Crear evento +</button>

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

            {modalAbierto && (
                <ModalCrearEvento
                    idOrg={idOrg}
                    onCerrar={() => setModalAbierto(false)}
                    onCreada={() => {
                        cargar();                  
                        setModalAbierto(false);   
                    }}
                />
            )}

        </section>
    );
}

export default ClubTusEventos;