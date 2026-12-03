import "./ClubResumen.css"
import TarjetaMetrica from "../../../components/Organizadores/Tarjetas/TarjetaMetrica";
import { useState, useEffect } from "react";
import { LuCircleDollarSign, LuCalendar, LuTicket, LuUser } from "react-icons/lu";
import { traerResumen } from "../../../services/ControlPanel";

function ClubResumen({ idOrg }) {
    const [resumen, setResumen] = useState({});
    const [error, setError] = useState(null);

    useEffect(() => {
        traerResumen(idOrg)
            .then(setResumen)
            .catch((error) => {
                console.error(error.response?.status, error.response?.data);
                setError("No se pudo cargar el ingreso");
            });

    }, [idOrg]);

    return (
        <section className="ClubIngreso">

            <div className="Clubseccion-header">
                <h2>Ingresos kelou ke.</h2>
            </div>

            {error && <p className="ClubIngreso-error-mensaje">{error}</p>}

            <div className="ClubIngreso-grid">
                <TarjetaMetrica
                    titulo="Ingresos"
                    valor={`${Number(resumen.total_recaudado ?? 0).toLocaleString("es-AR")} ARS`}
                    comparacion="todavia no funca"
                    icono={<LuCircleDollarSign />}
                />

                <TarjetaMetrica 
                titulo="Eventos" 
                valor={`${Number(resumen.total_eventos ?? 0).toLocaleString("es-AR")}`}
                icono={<LuCalendar />} 
                />


                <TarjetaMetrica
                    titulo="Entradas Vendidas"
                    valor={`${Number(resumen.entradas_vendidas ?? 0).toLocaleString("es-AR")}`}
                    icono={<LuTicket />}
                />


                <TarjetaMetrica
                    titulo="RPP"
                    valor={`${Number(resumen.total_rrpp ?? 0)}`}
                    icono={<LuUser />}
                />

            </div>

        </section>
    );
}

export default ClubResumen;