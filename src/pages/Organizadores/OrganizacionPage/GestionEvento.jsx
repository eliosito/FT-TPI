import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import {
    traerGestionEvento,
    venderEnCaja,
    validarCodigoTicket,
} from "../../../services/caja";
import ResumenEvento from "../../../components/Organizadores/Caja/ResumenEvento";
import ListaTickets from "../../../components/Organizadores/Caja/ListaTickets";
import NuevaVenta from "../../../components/Organizadores/Caja/NuevaVenta";
import ValidarCodigo from "../../../components/Organizadores/Caja/ValidarCodigo";
import "./GestionEvento.css";

export default function GestionEvento() {
    const { eventoId } = useParams();
    const [, navigate] = useLocation();

    const [datos, setDatos] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    async function cargar() {
        try {
            setError("");
            setDatos(await traerGestionEvento(eventoId));
        } catch (err) {
            console.error(err.response?.status, err.response?.data);
            setError("No se pudo cargar la gestión del evento.");
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        cargar();
    }, [eventoId]);

    async function completarVenta(metodoPagoId, items) {
        try {
            setMensaje("");
            const compra = await venderEnCaja(eventoId, metodoPagoId, items);
            setMensaje(`Venta registrada. Código de compra: ${compra.codigo}`);
            await cargar();
            return compra;
        } catch (err) {
            console.error(err.response?.status, err.response?.data);
            throw new Error(
                typeof err.response?.data === "string"
                    ? err.response.data
                    : "No se pudo completar la venta."
            );
        }
    }

    async function validarTicket(codigo) {
        await validarCodigoTicket(eventoId, codigo);
        setMensaje("Ticket validado correctamente.");
        await cargar();
    }

    if (cargando) return <p className="gestion-mensaje">Cargando evento...</p>;
    if (error) return <p className="gestion-mensaje gestion-error">{error}</p>;
    if (!datos) return null;

    return (
        <main className="gestion-evento">
            <header className="gestion-header">
                <h1>Gestión de entradas</h1>
                <button type="button" onClick={() => navigate("/entradas")}>
                    Volver
                </button>
            </header>

            {mensaje && <p className="gestion-exito">{mensaje}</p>}

            <div className="gestion-grid">
                <ResumenEvento
                    evento={datos.evento}
                    resumen={datos.resumen}
                />

                <ListaTickets tickets={datos.tickets} />

                <div className="gestion-columna-lateral">
                    <NuevaVenta
                        entradas={datos.entradas}
                        onCompletarVenta={completarVenta}
                    />
                    <ValidarCodigo onValidar={validarTicket} />
                </div>
            </div>
        </main>
    );
}