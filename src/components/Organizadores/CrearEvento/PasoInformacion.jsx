import { LuUpload } from "react-icons/lu";

export default function PasoInformacion({
    nombre,
    setNombre,
    descripcion,
    setDescripcion,
    vistaPortada,
    arrastrando,
    setArrastrando,
    elegirArchivo,
    soltarArchivo,
    fecha,
    setFecha,
    hora,
    setHora,
    lugar,
    setLugar,
    capacidad,
    setCapacidad,
    hoy,
    tiposPermitidos,
    maxMb,
}) {
    return (
        <>
            <label className="modalE-campo">
                <span>Título del evento</span>
                <input
                    placeholder="Ej. Fiesta de Primavera"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                />
            </label>

            <label className="modalE-campo">
                <span>Descripción</span>
                <textarea
                    placeholder="Contá qué ofrece el evento"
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
                    onDragOver={(e) => {
                        e.preventDefault();
                        setArrastrando(true);
                    }}
                    onDragLeave={() => setArrastrando(false)}
                    onDrop={soltarArchivo}
                >
                    <input
                        type="file"
                        accept={tiposPermitidos.join(",")}
                        onChange={(e) => {
                            elegirArchivo(e.target.files[0]);
                            e.target.value = "";
                        }}
                    />

                    {vistaPortada ? (
                        <>
                            <img src={vistaPortada} alt="Portada del evento" />
                            <span className="modalE-drop-cambiar">
                                Cambiar imagen
                            </span>
                        </>
                    ) : (
                        <>
                            <LuUpload className="modalE-drop-icono" />
                            <strong>Subir imagen o arrástrala aquí</strong>
                            <small>JPG, PNG o WEBP (máx. {maxMb} MB)</small>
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
                    <span>Ubicación</span>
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
                        value={capacidad}
                        onChange={(e) => setCapacidad(e.target.value)}
                        required
                    />
                </label>
            </div>
        </>
    );
}