import { useEffect, useRef, useState } from "react";
import Modal from "../Modal";
import {
    LuCalendarPlus,
    LuFileText,
    LuSend,
    LuTicket,
} from "react-icons/lu";

import PasoInformacion from "./CrearEvento/PasoInformacion";
import PasoEntradas from "./CrearEvento/PasoEntradas";
import PasoPublicacion from "./CrearEvento/PasoPublicacion";

import {
    crearEvento,
    crearEntradaEvento,
} from "../../services/eventosOrg";

import "./ModalCrearEvento.css";

const PASOS = [
    { nombre: "Información", icono: LuFileText },
    { nombre: "Entradas", icono: LuTicket },
    { nombre: "Publicación", icono: LuSend },
];

const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 5;
const ENTRADA_VACIA = {
    nombre: "",
    descripcion_corta: "",
    precio: "",
    cantidad: "",
};

function mensajeError(error, porDefecto) {
    if (error.response?.status === 413) {
        return `La imagen no puede pesar más de ${MAX_MB} MB`;
    }

    if (typeof error.response?.data === "string") {
        return error.response.data;
    }

    return porDefecto;
}

function fechaLocal(fecha) {
    const [anio, mes, dia] = fecha.split("-").map(Number);
    return new Date(anio, mes - 1, dia);
}

export default function ModalCrearEvento({
    idOrg,
    onCerrar,
    onCreada,
}) {
    const [paso, setPaso] = useState(0);

    // Información
    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [portada, setPortada] = useState(null);
    const [vistaPortada, setVistaPortada] = useState(null);
    const [arrastrando, setArrastrando] = useState(false);
    const [fecha, setFecha] = useState("");
    const [hora, setHora] = useState("");
    const [lugar, setLugar] = useState("");
    const [capacidad, setCapacidad] = useState("");

    // Entradas
    const [entradas, setEntradas] = useState([]);
    const [nueva, setNueva] = useState(ENTRADA_VACIA);
    const [errorEntrada, setErrorEntrada] = useState("");

    // Publicación
    const [eventoId, setEventoId] = useState(null);
    const [subidas, setSubidas] = useState([]);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState("");

    const formRef = useRef(null);
    const contadorId = useRef(0);

    const hoy = new Date().toLocaleDateString("en-CA");

    const capacidadNum = Number(capacidad) || 0;
    const totalEntradas = entradas.reduce(
        (total, entrada) => total + entrada.cantidad,
        0
    );

    // Crea una URL temporal para mostrar la portada.
    useEffect(() => {
        if (!portada) {
            setVistaPortada(null);
            return;
        }

        const url = URL.createObjectURL(portada);
        setVistaPortada(url);

        return () => URL.revokeObjectURL(url);
    }, [portada]);

    // Al cambiar de paso, vuelve el modal al principio.
    useEffect(() => {
        formRef.current?.parentElement?.scrollTo(0, 0);
    }, [paso]);

    function validarInfo() {
        if (!nombre.trim()) {
            return "Ingresá el título del evento";
        }

        if (!portada) {
            return "Subí una imagen de portada";
        }

        if (!fecha) {
            return "Elegí la fecha del evento";
        }

        if (fecha < hoy) {
            return "La fecha no puede ser anterior a hoy";
        }

        if (!hora) {
            return "Elegí el horario del evento";
        }

        if (!lugar.trim()) {
            return "Ingresá la ubicación";
        }

        if (!Number.isInteger(capacidadNum) || capacidadNum < 1) {
            return "La capacidad debe ser un número entero mayor a 0";
        }

        return null;
    }

    function validarEntradas() {
        if (entradas.length === 0) {
            return "Agregá al menos un tipo de entrada";
        }

        if (totalEntradas > capacidadNum) {
            return `Las entradas suman ${totalEntradas} y la capacidad total es ${capacidadNum}`;
        }

        return null;
    }

    function validarHasta(destino) {
        if (destino >= 1) {
            const mensaje = validarInfo();

            if (mensaje) {
                return { paso: 0, mensaje };
            }
        }

        if (destino >= 2) {
            const mensaje = validarEntradas();

            if (mensaje) {
                return { paso: 1, mensaje };
            }
        }

        return null;
    }

    function irA(destino) {
        if (destino > paso) {
            const problema = validarHasta(destino);

            if (problema) {
                setPaso(problema.paso);
                setError(problema.mensaje);
                return;
            }
        }

        setError("");
        setPaso(destino);
    }

    function cerrar() {
        if (enviando) return;

        if (eventoId) {
            onCreada();
        } else {
            onCerrar();
        }
    }

    function elegirArchivo(archivo) {
        setError("");

        if (!archivo) return;

        if (!TIPOS_PERMITIDOS.includes(archivo.type)) {
            setError("Elegí una imagen JPG, PNG o WEBP");
            return;
        }

        if (archivo.size > MAX_MB * 1024 * 1024) {
            setError(`La imagen no puede pesar más de ${MAX_MB} MB`);
            return;
        }

        setPortada(archivo);
    }

    function soltarArchivo(e) {
        e.preventDefault();
        setArrastrando(false);
        elegirArchivo(e.dataTransfer.files[0]);
    }

    function cambiarNueva(campo) {
        return (e) => {
            setNueva((anterior) => ({
                ...anterior,
                [campo]: e.target.value,
            }));
        };
    }

    function agregarEntrada() {
        const nombreEntrada = nueva.nombre.trim();
        const precio = Number(nueva.precio);
        const cantidad = Number(nueva.cantidad);

        if (!nombreEntrada) {
            setErrorEntrada("Poné un nombre a la entrada");
            return;
        }

        if (
            nueva.precio === "" ||
            !Number.isInteger(precio) ||
            precio < 0
        ) {
            setErrorEntrada(
                "El precio debe ser un número entero mayor o igual a 0"
            );
            return;
        }

        if (!Number.isInteger(cantidad) || cantidad < 1) {
            setErrorEntrada(
                "La cantidad debe ser un número entero mayor a 0"
            );
            return;
        }

        const nombreRepetido = entradas.some(
            (entrada) =>
                entrada.nombre.toLowerCase() ===
                nombreEntrada.toLowerCase()
        );

        if (nombreRepetido) {
            setErrorEntrada(
                "Ya agregaste una entrada con ese nombre"
            );
            return;
        }

        if (totalEntradas + cantidad > capacidadNum) {
            setErrorEntrada(
                `Solo quedan ${
                    capacidadNum - totalEntradas
                } lugares de la capacidad total`
            );
            return;
        }

        contadorId.current += 1;

        setEntradas((anteriores) => [
            ...anteriores,
            {
                id: contadorId.current,
                nombre: nombreEntrada,
                descripcion_corta: nueva.descripcion_corta.trim(),
                precio,
                cantidad,
            },
        ]);

        setNueva(ENTRADA_VACIA);
        setErrorEntrada("");
    }

    function quitarEntrada(id) {
        setEntradas((anteriores) =>
            anteriores.filter((entrada) => entrada.id !== id)
        );
    }

    function teclaNueva(e) {
        if (e.key === "Enter") {
            e.preventDefault();
            agregarEntrada();
        }
    }

    async function publicar() {
        const problema = validarHasta(2);

        if (problema) {
            setPaso(problema.paso);
            setError(problema.mensaje);
            return;
        }

        setEnviando(true);
        setError("");

        let id = eventoId;

        // 1. Crear el evento una sola vez.
        if (!id) {
            const datos = new FormData();

            datos.append("nombre", nombre.trim());
            datos.append("descripcion", descripcion.trim());
            datos.append("organizacion_id", idOrg);
            datos.append("fecha", fecha);
            datos.append("hora", hora);
            datos.append("lugar", lugar.trim());
            datos.append("capacidad", capacidadNum);
            datos.append("imagen", portada);

            try {
                const resultado = await crearEvento(datos);
                id = resultado?.id_evento;
            } catch (err) {
                console.error(
                    err.response?.status,
                    err.response?.data
                );

                setError(
                    mensajeError(
                        err,
                        "No se pudo crear el evento"
                    )
                );
                setEnviando(false);
                return;
            }

            if (!id) {
                setError(
                    "El evento se creó, pero el servidor no devolvió su id."
                );
                setEnviando(false);
                return;
            }

            setEventoId(id);
        }

        // 2. Subir solo las entradas que todavía no se crearon.
        const entradasSubidas = new Set(subidas);

        for (const entrada of entradas) {
            if (entradasSubidas.has(entrada.id)) continue;

            try {
                await crearEntradaEvento(id, {
                    nombre: entrada.nombre,
                    descripcion_corta: entrada.descripcion_corta,
                    precio: entrada.precio,
                    cantidad: entrada.cantidad,
                });

                entradasSubidas.add(entrada.id);
                setSubidas([...entradasSubidas]);
            } catch (err) {
                console.error(
                    err.response?.status,
                    err.response?.data
                );

                setError(
                    `No se pudo crear la entrada "${entrada.nombre}": ${
                        mensajeError(err, "error desconocido")
                    }. Tocá Reintentar.`
                );

                setEnviando(false);
                return;
            }
        }

        onCreada();
    }

    function enviar(e) {
        e.preventDefault();

        if (enviando) return;

        if (paso < 2) {
            irA(paso + 1);
        } else {
            publicar();
        }
    }

    const fechaObj =
        paso === 2 && fecha ? fechaLocal(fecha) : null;

    return (
        <Modal abierto={true} onCerrar={cerrar} variante="priv">
            <form
                className="modalE-form"
                onSubmit={enviar}
                ref={formRef}
            >
                <div className="modalE-header">
                    <div className="modalE-icono">
                        <LuCalendarPlus />
                    </div>

                    <div>
                        <h3>Crear evento</h3>
                        <p>Completa los datos para publicar tu evento</p>
                    </div>
                </div>

                <div className="modalE-tabs">
                    {PASOS.map(({ nombre: titulo, icono: Icono }, index) => (
                        <button
                            key={titulo}
                            type="button"
                            className={[
                                "modalE-tab",
                                index === paso
                                    ? "modalE-tab--activo"
                                    : "",
                            ].join(" ")}
                            onClick={() => irA(index)}
                            disabled={enviando || Boolean(eventoId)}
                        >
                            <Icono />
                            {titulo}
                        </button>
                    ))}
                </div>

                {paso === 0 && (
                    <PasoInformacion
                        nombre={nombre}
                        setNombre={setNombre}
                        descripcion={descripcion}
                        setDescripcion={setDescripcion}
                        vistaPortada={vistaPortada}
                        arrastrando={arrastrando}
                        setArrastrando={setArrastrando}
                        elegirArchivo={elegirArchivo}
                        soltarArchivo={soltarArchivo}
                        fecha={fecha}
                        setFecha={setFecha}
                        hora={hora}
                        setHora={setHora}
                        lugar={lugar}
                        setLugar={setLugar}
                        capacidad={capacidad}
                        setCapacidad={setCapacidad}
                        hoy={hoy}
                        tiposPermitidos={TIPOS_PERMITIDOS}
                        maxMb={MAX_MB}
                    />
                )}

                {paso === 1 && (
                    <PasoEntradas
                        entradas={entradas}
                        nueva={nueva}
                        cambiarNueva={cambiarNueva}
                        agregarEntrada={agregarEntrada}
                        quitarEntrada={quitarEntrada}
                        teclaNueva={teclaNueva}
                        errorEntrada={errorEntrada}
                        capacidad={capacidadNum}
                        totalEntradas={totalEntradas}
                    />
                )}

                {paso === 2 && (
                    <PasoPublicacion
                        nombre={nombre}
                        descripcion={descripcion}
                        vistaPortada={vistaPortada}
                        fechaObj={fechaObj}
                        hora={hora}
                        lugar={lugar}
                        entradas={entradas}
                    />
                )}

                {eventoId && (
                    <p className="modalE-aviso">
                        El evento ya se creó. Tocá Reintentar para completar
                        las entradas que falten.
                    </p>
                )}

                {error && (
                    <p className="modalE-error">{error}</p>
                )}

                <div className="modalE-footer">
                    {paso === 0 ? (
                        <button
                            type="button"
                            className="modalE-cancelar"
                            onClick={cerrar}
                        >
                            Cancelar
                        </button>
                    ) : (
                        <button
                            type="button"
                            className="modalE-cancelar"
                            onClick={() => irA(paso - 1)}
                            disabled={enviando || Boolean(eventoId)}
                        >
                            Volver
                        </button>
                    )}

                    <button
                        type="submit"
                        className="modalE-enviar"
                        disabled={enviando}
                    >
                        {paso < 2
                            ? "Continuar"
                            : enviando
                              ? "Publicando..."
                              : eventoId
                                ? "Reintentar"
                                : "Publicar"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}