import { useState, useEffect, useRef } from "react";
import api from "../../api";
import {
    LuCalendarPlus,
    LuFileText,
    LuTicket,
    LuSend,
    LuUpload,
    LuPlus,
    LuTrash2,
    LuCalendar,
    LuClock,
    LuMapPin,
} from "react-icons/lu";
import "./ModalCrearEvento.css";
import Modal from "../../components/Modal"

const PASOS = [
    { nombre: "Información", icono: LuFileText },
    { nombre: "Entradas", icono: LuTicket },
    { nombre: "Publicación", icono: LuSend },
];

const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 5;
const MAX_DESC_CORTA = 50;
const ENTRADA_VACIA = { nombre: "", descripcion_corta: "", precio: "", cantidad: "" };

// Saca un texto legible del error que devuelve el backend
function mensajeError(err, porDefecto) {
    if (err.response?.status === 413) return `La imagen no puede pesar más de ${MAX_MB} MB`;
    if (typeof err.response?.data === "string" && err.response.data) return err.response.data;
    return porDefecto;
}

function formatearPrecio(n) {
    return `$${Number(n).toLocaleString("es-AR")}`;
}

// "2026-12-24" -> Date local (new Date("2026-12-24") lo toma en UTC y corre el día)
function fechaLocal(iso) {
    const [a, m, d] = iso.split("-").map(Number);
    return new Date(a, m - 1, d);
}

export default function ModalCrearEvento({ idOrg, onCerrar, onCreada }) {
    const [paso, setPaso] = useState(0);

    // Paso 1: información
    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [portada, setPortada] = useState(null);
    const [vistaPortada, setVistaPortada] = useState(null);
    const [arrastrando, setArrastrando] = useState(false);
    const [fecha, setFecha] = useState("");
    const [hora, setHora] = useState("");
    const [lugar, setLugar] = useState("");
    const [capacidad, setCapacidad] = useState("");

    // Paso 2: entradas
    const [entradas, setEntradas] = useState([]);
    const [nueva, setNueva] = useState(ENTRADA_VACIA);
    const [errorEntrada, setErrorEntrada] = useState("");

    // Paso 3: publicación
    const [eventoId, setEventoId] = useState(null);   // se llena cuando el evento ya se creó
    const [subidas, setSubidas] = useState([]);       // ids locales de entradas ya creadas en el servidor
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState("");

    const formRef = useRef(null);
    const contadorId = useRef(0);

    const hoy = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD en hora local
    const capacidadNum = Number(capacidad) || 0;
    const totalEntradas = entradas.reduce((suma, e) => suma + e.cantidad, 0);

    // Vista previa de la portada (y liberar la URL temporal cuando cambia)
    useEffect(() => {
        if (!portada) {
            setVistaPortada(null);
            return;
        }
        const url = URL.createObjectURL(portada);
        setVistaPortada(url);
        return () => URL.revokeObjectURL(url);
    }, [portada]);

    // Al cambiar de paso, volver arriba del modal (el que scrollea es .modal-caja)
    useEffect(() => {
        formRef.current?.parentElement?.scrollTo(0, 0);
    }, [paso]);

    /* ===== Validaciones (devuelven el mensaje de error o null) ===== */

    function validarInfo() {
        if (!nombre.trim()) return "Ingresá el título del evento";
        if (!portada) return "Subí una imagen de portada";
        if (!fecha) return "Elegí la fecha del evento";
        if (fecha < hoy) return "La fecha no puede ser anterior a hoy";
        if (!hora) return "Elegí el horario del evento";
        if (!lugar.trim()) return "Ingresá la ubicación";
        if (!Number.isInteger(capacidadNum) || capacidadNum < 1) {
            return "La capacidad debe ser un número entero mayor a 0";
        }
        return null;
    }

    function validarEntradas() {
        if (entradas.length === 0) return "Agregá al menos un tipo de entrada";
        if (totalEntradas > capacidadNum) {
            return `Las entradas suman ${totalEntradas} y la capacidad total es ${capacidadNum}`;
        }
        return null;
    }

    // Revisa todos los pasos anteriores al destino y dice cuál falla
    function errorHasta(destino) {
        if (destino >= 1) {
            const mensaje = validarInfo();
            if (mensaje) return { paso: 0, mensaje };
        }
        if (destino >= 2) {
            const mensaje = validarEntradas();
            if (mensaje) return { paso: 1, mensaje };
        }
        return null;
    }

    /* ===== Navegación ===== */

    function irA(destino) {
        if (destino > paso) {
            const problema = errorHasta(destino);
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
        // Si el evento ya se creó (aunque falten entradas), refrescar el listado al salir
        if (eventoId) onCreada();
        else onCerrar();
    }

    /* ===== Portada ===== */

    function elegirArchivo(archivo) {
        if (!archivo) return;
        setError("");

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

    /* ===== Entradas ===== */

    function cambiarNueva(campo) {
        return (e) => setNueva((previa) => ({ ...previa, [campo]: e.target.value }));
    }

    function agregarEntrada() {
        const nombreEntrada = nueva.nombre.trim();
        const precio = Number(nueva.precio);
        const cantidad = Number(nueva.cantidad);

        if (!nombreEntrada) return setErrorEntrada("Poné un nombre a la entrada");
        if (nueva.precio === "" || !Number.isInteger(precio) || precio < 0) {
            return setErrorEntrada("El precio debe ser un número entero mayor o igual a 0");
        }
        if (!Number.isInteger(cantidad) || cantidad < 1) {
            return setErrorEntrada("La cantidad debe ser un número entero mayor a 0");
        }
        if (entradas.some((e) => e.nombre.toLowerCase() === nombreEntrada.toLowerCase())) {
            return setErrorEntrada("Ya agregaste una entrada con ese nombre");
        }
        if (totalEntradas + cantidad > capacidadNum) {
            return setErrorEntrada(`Solo quedan ${capacidadNum - totalEntradas} lugares de la capacidad total`);
        }

        contadorId.current += 1;
        setEntradas((previas) => [
            ...previas,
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
        setEntradas((previas) => previas.filter((e) => e.id !== id));
    }

    // Enter en el formulario de nueva entrada agrega la entrada (no avanza de paso)
    function teclaNueva(e) {
        if (e.key === "Enter") {
            e.preventDefault();
            agregarEntrada();
        }
    }

    /* ===== Publicar ===== */

    async function publicar() {
        const problema = errorHasta(2);
        if (problema) {
            setPaso(problema.paso);
            setError(problema.mensaje);
            return;
        }

        setEnviando(true);
        setError("");

        let id = eventoId;

        // 1) Crear el evento (solo si todavía no se creó, así un reintento no lo duplica)
        if (!id) {
            try {
                const datos = new FormData();
                datos.append("nombre", nombre.trim());
                datos.append("descripcion", descripcion.trim());
                datos.append("organizacion_id", idOrg);
                datos.append("fecha", fecha);
                datos.append("hora", hora);
                datos.append("lugar", lugar.trim());
                datos.append("capacidad", capacidadNum);
                datos.append("imagen", portada);

                const { data } = await api.post("eventos/crear", datos);
                id = data?.id_evento;
            } catch (err) {
                console.error(err.response?.status, err.response?.data);
                setError(mensajeError(err, "No se pudo crear el evento"));
                setEnviando(false);
                return;
            }

            if (!id) {
                // El evento se creó pero el backend no devolvió el id (falta el cambio en eventos/crear)
                setError("El evento se creó, pero el servidor no devolvió su id. Revisá que eventos/crear responda { id_evento }.");
                setEnviando(false);
                return;
            }
            setEventoId(id);
        }

        // 2) Crear las entradas que todavía no se subieron
        const hechas = new Set(subidas);
        for (const entrada of entradas) {
            if (hechas.has(entrada.id)) continue;

            try {
                await api.post(`eventos/${id}/entradas`, {
                    nombre: entrada.nombre,
                    descripcion_corta: entrada.descripcion_corta,
                    precio: entrada.precio,
                    cantidad: entrada.cantidad,
                });
                hechas.add(entrada.id);
                setSubidas([...hechas]);
            } catch (err) {
                console.error(err.response?.status, err.response?.data);
                setError(`No se pudo crear la entrada "${entrada.nombre}": ${mensajeError(err, "error desconocido")}. Tocá Reintentar.`);
                setEnviando(false);
                return;
            }
        }

        onCreada();
    }

    function enviar(e) {
        e.preventDefault();
        if (enviando) return;

        if (paso < 2) irA(paso + 1);
        else publicar();
    }

    /* ===== Render ===== */

    const fechaObj = paso === 2 && fecha ? fechaLocal(fecha) : null;

    return (
        <Modal abierto={true} onCerrar={cerrar} variante="priv">
            <form className="modalE-form" onSubmit={enviar} ref={formRef}>

                <div className="modalE-header">
                    <div className="modalE-icono"><LuCalendarPlus /></div>
                    <div>
                        <h3>Crear evento</h3>
                        <p>Completa los datos para publicar tu evento</p>
                    </div>
                </div>

                <div className="modalE-tabs">
                    {PASOS.map(({ nombre: titulo, icono: Icono }, i) => (
                        <button
                            key={titulo}
                            type="button"
                            className={`modalE-tab ${i === paso ? "modalE-tab--activo" : ""}`}
                            onClick={() => irA(i)}
                            disabled={enviando || !!eventoId}
                        >
                            <Icono />
                            {titulo}
                        </button>
                    ))}
                </div>

                {/* ===== Paso 1: Información ===== */}
                {paso === 0 && (
                    <>
                        <label className="modalE-campo">
                            <span>Titulo del evento</span>
                            <input
                                placeholder="Ej. Fiesta de Primavera"
                                value={nombre}
                                onChange={(e) => setNombre(e.target.value)}
                                required
                            />
                        </label>

                        <label className="modalE-campo">
                            <span>Descripcion</span>
                            <textarea
                                placeholder="Conta que ofrece la fiesta, artistas, musica, beneficios..."
                                value={descripcion}
                                onChange={(e) => setDescripcion(e.target.value)}
                            />
                        </label>

                        <div className="modalE-campo">
                            <span>Imagen de portada</span>
                            <label
                                className={[
                                    "modalE-drop",
                                    arrastrando ? "modalE-drop--arrastrando" : "",
                                    vistaPortada ? "modalE-drop--con-imagen" : "",
                                ].join(" ")}
                                onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }}
                                onDragLeave={() => setArrastrando(false)}
                                onDrop={soltarArchivo}
                            >
                                <input
                                    type="file"
                                    accept={TIPOS_PERMITIDOS.join(",")}
                                    onChange={(e) => {
                                        elegirArchivo(e.target.files[0]);
                                        e.target.value = ""; // permite volver a elegir el mismo archivo
                                    }}
                                />
                                {vistaPortada ? (
                                    <>
                                        <img src={vistaPortada} alt="Portada del evento" />
                                        <span className="modalE-drop-cambiar">Cambiar imagen</span>
                                    </>
                                ) : (
                                    <>
                                        <LuUpload className="modalE-drop-icono" />
                                        <strong>Subir imagen o arrástrala aquí</strong>
                                        <small>JPG, PNG o WEBP (máx. {MAX_MB} MB)</small>
                                    </>
                                )}
                            </label>
                        </div>

                        <div className="modalE-fila">
                            <label className="modalE-campo">
                                <span>Fecha</span>
                                <input
                                    type="date"
                                    min={hoy}
                                    value={fecha}
                                    onChange={(e) => setFecha(e.target.value)}
                                    required
                                />
                            </label>

                            <label className="modalE-campo">
                                <span>Horario</span>
                                <input
                                    type="time"
                                    value={hora}
                                    onChange={(e) => setHora(e.target.value)}
                                    required
                                />
                            </label>
                        </div>

                        <div className="modalE-fila">
                            <label className="modalE-campo">
                                <span>Ubicacion</span>
                                <input
                                    placeholder="Seleccionar local"
                                    value={lugar}
                                    onChange={(e) => setLugar(e.target.value)}
                                    required
                                />
                            </label>

                            <label className="modalE-campo">
                                <span>Capacidad total</span>
                                <input
                                    type="number"
                                    min="1"
                                    placeholder="600 personas"
                                    value={capacidad}
                                    onChange={(e) => setCapacidad(e.target.value)}
                                    required
                                />
                            </label>
                        </div>
                    </>
                )}

                {/* ===== Paso 2: Entradas ===== */}
                {paso === 1 && (
                    <>
                        <h4 className="modalE-subtitulo">Tipos de entrada</h4>

                        <div className="modalE-lista">
                            {entradas.length === 0 && (
                                <p className="modalE-vacio">Todavía no agregaste entradas</p>
                            )}

                            {entradas.map((entrada) => (
                                <div className="modalE-entrada" key={entrada.id}>
                                    <div className="modalE-entrada-info">
                                        <strong>{entrada.nombre}</strong>
                                        {entrada.descripcion_corta && <small>{entrada.descripcion_corta}</small>}
                                        <small>Cantidad: {entrada.cantidad.toLocaleString("es-AR")}</small>
                                    </div>
                                    <span className="modalE-entrada-precio">{formatearPrecio(entrada.precio)}</span>
                                    <button
                                        type="button"
                                        className="modalE-quitar"
                                        onClick={() => quitarEntrada(entrada.id)}
                                        aria-label={`Quitar ${entrada.nombre}`}
                                    >
                                        <LuTrash2 />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <p className="modalE-resumen">
                            Entradas asignadas: {totalEntradas.toLocaleString("es-AR")} de {capacidadNum.toLocaleString("es-AR")}
                        </p>

                        <div className="modalE-nueva" onKeyDown={teclaNueva}>
                            <h4 className="modalE-subtitulo">Agrega Entrada</h4>

                            <div className="modalE-fila">
                                <label className="modalE-campo">
                                    <span>Nombre</span>
                                    <input
                                        placeholder="Ej. VIP"
                                        value={nueva.nombre}
                                        onChange={cambiarNueva("nombre")}
                                    />
                                </label>

                                <label className="modalE-campo">
                                    <span>
                                        Descripcion corta
                                        <em className="modalE-contador">{nueva.descripcion_corta.length}/{MAX_DESC_CORTA}</em>
                                    </span>
                                    <input
                                        placeholder="Ej. Acceso exclusivo"
                                        maxLength={MAX_DESC_CORTA}
                                        value={nueva.descripcion_corta}
                                        onChange={cambiarNueva("descripcion_corta")}
                                    />
                                </label>
                            </div>

                            <div className="modalE-fila modalE-fila--fin">
                                <label className="modalE-campo">
                                    <span>Precio ($)</span>
                                    <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        placeholder="10000"
                                        value={nueva.precio}
                                        onChange={cambiarNueva("precio")}
                                    />
                                </label>

                                <label className="modalE-campo">
                                    <span>Numero de entradas</span>
                                    <input
                                        type="number"
                                        min="1"
                                        step="1"
                                        placeholder="200"
                                        value={nueva.cantidad}
                                        onChange={cambiarNueva("cantidad")}
                                    />
                                </label>

                                <button
                                    type="button"
                                    className="modalE-agregar"
                                    onClick={agregarEntrada}
                                    aria-label="Agregar entrada"
                                >
                                    <LuPlus />
                                </button>
                            </div>

                            {errorEntrada && <p className="modalE-error">{errorEntrada}</p>}
                        </div>
                    </>
                )}

                {/* ===== Paso 3: Publicación (vista previa) ===== */}
                {paso === 2 && (
                    <>
                        <h4 className="modalE-subtitulo">Vista Previa</h4>

                        <div className="modalE-preview">
                            {vistaPortada && (
                                <img className="modalE-preview-img" src={vistaPortada} alt="Portada del evento" />
                            )}

                            <div className="modalE-preview-cuerpo">
                                <div className="modalE-preview-cabecera">
                                    {fechaObj && (
                                        <div className="modalE-preview-fecha">
                                            <strong>{fechaObj.getDate()}</strong>
                                            <span>{fechaObj.toLocaleDateString("es-AR", { month: "short" }).replace(".", "")}</span>
                                        </div>
                                    )}
                                    <h4 className="modalE-preview-titulo">{nombre}</h4>
                                </div>

                                <div className="modalE-preview-meta">
                                    {fechaObj && (
                                        <span>
                                            <LuCalendar />
                                            {fechaObj.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" })}
                                        </span>
                                    )}
                                    <span><LuClock />{hora} hs</span>
                                    <span><LuMapPin />{lugar}</span>
                                </div>

                                {descripcion.trim() && (
                                    <p className="modalE-preview-desc">{descripcion}</p>
                                )}

                                <table className="modalE-tabla">
                                    <thead>
                                        <tr>
                                            <th>Tipo de Entrada</th>
                                            <th>Precio</th>
                                            <th>Cantidad</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {entradas.map((entrada) => (
                                            <tr key={entrada.id}>
                                                <td>{entrada.nombre}</td>
                                                <td>{formatearPrecio(entrada.precio)}</td>
                                                <td>{entrada.cantidad.toLocaleString("es-AR")}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {eventoId && (
                            <p className="modalE-aviso">
                                El evento ya se creó. Faltan entradas por subir: tocá Reintentar para completarlas.
                            </p>
                        )}
                    </>
                )}

                {error && <p className="modalE-error">{error}</p>}

                <div className="modalE-footer">
                    {paso === 0 ? (
                        <button type="button" className="modalE-cancelar" onClick={cerrar}>
                            Cancelar
                        </button>
                    ) : (
                        <button
                            type="button"
                            className="modalE-cancelar"
                            onClick={() => irA(paso - 1)}
                            disabled={enviando || !!eventoId}
                        >
                            Volver
                        </button>
                    )}

                    <button type="submit" className="modalE-enviar" disabled={enviando}>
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