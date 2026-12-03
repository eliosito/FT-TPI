import "./DetalleEvento.css";
import { useState, useEffect } from "react";
import {
    LuTicket,
    LuTicketCheck,
    LuTicketPercent,
    LuTicketPlus,
} from "react-icons/lu";

import { traerEntradasEvento } from "../../../services/entradas";

const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

const ICONOS_ENTRADAS = [
    LuTicket,
    LuTicketCheck,
    LuTicketPercent,
    LuTicketPlus,
];

const COLORES_ENTRADAS = ["#d59b00", "#89c900", "#2c9bd1", "#d34b8c"];


function DetalleEvento({ evento, onCerrar, onAgregar }) {
    const [entradas, setEntradas] = useState([]);
    const [cantidades, setCantidades] = useState({});
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");


    // fecha llega como "2026-11-18"
    const [, mesNumero, diaNumero] = evento.fecha.slice(0, 10).split("-");
    const dia = Number(diaNumero);
    const mes = meses[Number(mesNumero) - 1];

    useEffect(() => {
        let vigente = true;

        async function cargarEntradas() {
            setCargando(true);
            setError("");

            try {
                const datos = await traerEntradasEvento(evento.id_evento);

                if (!vigente) return;

                const entradasConIcono = datos.map((entrada) => {
                    const indiceIcono = Math.floor(Math.random() * ICONOS_ENTRADAS.length);
                    const Icono = ICONOS_ENTRADAS[indiceIcono];

                    return {
                        ...entrada,
                        Icono,
                        colorIcono: COLORES_ENTRADAS[
                            indiceIcono % COLORES_ENTRADAS.length
                        ],
                    };
                });

                setEntradas(entradasConIcono);
                setCantidades(
                    Object.fromEntries(
                        datos.map((entrada) => [entrada.id_entrada, 0])
                    )
                );
            } catch (err) {
                console.error(err.response?.status, err.response?.data);
                if (vigente) setError("No se pudieron cargar las entradas.");
            } finally {
                if (vigente) setCargando(false);
            }
        }

        cargarEntradas();

        return () => {
            vigente = false;
        };
    }, [evento.id_evento]);

    function cambiarCantidad(entrada, valor) {
        const cantidad = Math.max(
            0,
            Math.min(Number(valor) || 0, Number(entrada.cantidad) || 0)
        );

        setCantidades((actuales) => ({
            ...actuales,
            [entrada.id_entrada]: cantidad,
        }));
    }

    function prepararCarrito() {
        const seleccion = entradas
            .filter((entrada) => cantidades[entrada.id_entrada] > 0)
            .map((entrada) => ({
                entrada_id: entrada.id_entrada,
                nombreEntrada: entrada.nombre,
                precio: Number(entrada.precio),
                cantidad: cantidades[entrada.id_entrada],
                stock: Number(entrada.cantidad),

                evento_id: evento.id_evento,
                nombreEvento: evento.nombre,
                imagenEvento: evento.imagen,
                lugarEvento: evento.lugar,
                fechaEvento: evento.fecha,
            }));

        onAgregar?.(seleccion);
    }


    return (
        <article className="detalle">

            <img className="detalle-imagen" src={evento.imagen} alt={evento.nombre} />

            <div className="detalle-cuerpo">

                {/* Fecha + título + descripción */}
                <div className="detalle-cabecera">

                    <div className="detalle-fecha">
                        <span className="detalle-fecha-dia">{dia}</span>
                        <span className="detalle-fecha-mes">{mes}</span>
                    </div>

                    <div className="detalle-info">
                        <h2 className="detalle-titulo">
                            <span className="detalle-nombre">{evento.nombre}</span>
                            {" - "}
                            <span className="detalle-lugar">{evento.lugar}</span>
                        </h2>

                        <p className="detalle-descripcion-titulo">Descripcion: {evento.descripcion}</p>
                        <div className="detalle-descripcion">
                            {/* acá va la descripción del evento */}
                        </div>
                    </div>

                </div>

                {/* Entradas */}
                <h3 className="detalle-entradas-titulo">Entradas:</h3>

                <div className="detalle-entradas">

                    <div className="detalle-entradas-encabezado">
                        <span className="detalle-col-tipo">Tipo de Entrada</span>
                        <span className="detalle-col-precio">Precio</span>
                        <span className="detalle-col-cantidad">Cantidad</span>
                    </div>

                    <div className="detalle-entradas-lista">
                        {cargando && <p className="detalle-entradas-mensaje">Cargando entradas...</p>}
                        {error && <p className="detalle-entradas-mensaje detalle-entradas-error">{error}</p>}

                        {!cargando && !error && entradas.length === 0 && (
                            <p className="detalle-entradas-mensaje">
                                Este evento todavía no tiene entradas.
                            </p>
                        )}

                        {!cargando && !error && entradas.map((entrada) => {
                            const Icono = entrada.Icono;
                            const disponibles = Number(entrada.cantidad) || 0;

                            return (
                                <div className="detalle-entrada-fila" key={entrada.id_entrada}>
                                    <div className="detalle-col-tipo">
                                        <span
                                            className="detalle-entrada-icono"
                                            style={{ color: entrada.colorIcono }}
                                        >
                                            <Icono aria-hidden="true" />
                                        </span>

                                        <div className="detalle-entrada-texto">
                                            <span className="detalle-entrada-nombre">{entrada.nombre}</span>
                                            {entrada.descripcion_corta && (
                                                <small className="detalle-entrada-corta">{entrada.descripcion_corta}</small>
                                            )}
                                        </div>
                                    </div>

                                    <div className="detalle-col-precio">
                                        {Number(entrada.precio).toLocaleString("es-AR")}$
                                    </div>

                                    <div className="detalle-col-cantidad">
                                        <input
                                            type="number"
                                            min="0"
                                            max={disponibles}
                                            value={cantidades[entrada.id_entrada] ?? 0}
                                            onChange={(e) =>
                                                cambiarCantidad(entrada, e.target.value)
                                            }
                                            aria-label={`Cantidad de entradas ${entrada.nombre}`}
                                            disabled={disponibles === 0}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="detalle-acciones">
                    <button
                        type="button"
                        className="detalle-boton"
                        onClick={prepararCarrito}
                        disabled={cargando || Boolean(error) || entradas.length === 0}
                    >
                        Agregar al carro
                    </button>

                    <button
                        type="button"
                        className="detalle-boton detalle-boton-cancelar"
                        onClick={onCerrar}
                    >
                        Cancelar
                    </button>
                </div>
            </div>
        </article>
    );
}

export default DetalleEvento;