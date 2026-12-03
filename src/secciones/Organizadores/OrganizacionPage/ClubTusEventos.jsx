import "./ClubTusPublicaciones.css"
import TarjetaEventoPrivado from "../../../components/Organizadores/Tarjetas/TarjetaEventoPrivado";
import { useState, useEffect } from "react";
import { traerEventosOrg, traerEventosOrgArchivados } from "../../../services/eventosOrg";
import { eliminarEvento } from "../../../services/eventos";
import ModalCrearEvento from "../../../components/Organizadores/ModalCrearEvento";
import ModalEditarEvento from "../../../components/Organizadores/ModalEditarEvento";

function ClubTusEventos({ idOrg }) {
    const [modalAbierto, setModalAbierto] = useState(false);
    const [eventos, setEventos] = useState([]);
    const [error, setError] = useState(null);

    const [eventosArchivados, setEventosArchivados] = useState([]);
    const [mostrarArchivados, setMostrarArchivados] = useState(false);
    const [archivadosCargados, setArchivadosCargados] = useState(false);
    const [errorArchivados, setErrorArchivados] = useState("");

    const [editando, setEditando] = useState(null);

    async function alternarArchivados() {
        const abrir = !mostrarArchivados;
        setMostrarArchivados(abrir);

        if (abrir && !archivadosCargados) {
            try {
                const datos = await traerEventosOrgArchivados(idOrg);
                setEventosArchivados(datos);
                setArchivadosCargados(true);
                setErrorArchivados("");
            } catch (err) {
                console.error(err.response?.status, err.response?.data);
                setErrorArchivados("No se pudieron cargar los eventos finalizados.");
            }
        }
    }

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

    // NUEVO: eliminar un evento
    async function eliminar(idEvento) {
        if (!window.confirm("¿Seguro que querés eliminar este evento?")) return;

        try {
            await eliminarEvento(idOrg, idEvento);
            setEventos((prev) => prev.filter((e) => e.id_evento !== idEvento));
        } catch (err) {
            console.error(err.response?.status, err.response?.data);
            if (err.response?.status === 403) {
                setError("No tenés permisos para eliminar eventos");
            } else {
                setError("No se pudo eliminar el evento");
            }
        }
    }

    useEffect(() => {
        cargar();
    }, [idOrg]);

    return (
        <>
            <section className="ClubTusPublicaciones">

                <div className="ClubPubli-header">
                    <h2>Tus Eventos.</h2>
                    <button onClick={() => setModalAbierto(true)}>Crear evento +</button>
                </div>

                {error && <p className="ClubPublierror-mensaje">{error}</p>}

                <div className="ClubPubli-grid">
                    {eventos.map((evento) => (
                        <TarjetaEventoPrivado
                            key={evento.id_evento}
                            evento={evento}
                            onEliminar={() => eliminar(evento.id_evento)}   // NUEVO
                            onEditar={() => setEditando(evento)}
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

                {editando && (
                    <ModalEditarEvento
                        key={editando.id_evento}
                        idOrg={idOrg}
                        evento={editando}
                        onCerrar={() => setEditando(null)}
                        onEditado={async () => {
                            await cargar();
                            setEditando(null);
                        }}
                    />
                )}

            </section>
            <section className="ClubEventos-archivados">
                <button type="button" onClick={alternarArchivados}>
                    {mostrarArchivados ? "Ocultar eventos finalizados" : "Ver eventos finalizados"}
                </button>

                {mostrarArchivados && (
                    <>
                        {errorArchivados && (
                            <p className="ClubPublierror-mensaje">{errorArchivados}</p>
                        )}

                        {!errorArchivados && eventosArchivados.length === 0 && (
                            <p>No hay eventos finalizados.</p>
                        )}

                        <div className="ClubPubli-grid">
                            {eventosArchivados.map((evento) => (
                                <TarjetaEventoPrivado
                                    key={evento.id_evento}
                                    evento={evento}
                                />
                            ))}
                        </div>
                    </>
                )}
            </section>
        </>
    );
}

export default ClubTusEventos;