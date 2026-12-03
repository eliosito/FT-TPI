import { useState } from "react";

export default function ValidarCodigo({ onValidar }) {
    const [codigo, setCodigo] = useState("");
    const [error, setError] = useState("");
    const [procesando, setProcesando] = useState(false);

    async function enviar(e) {
        e.preventDefault();
        setError("");

        try {
            setProcesando(true);
            await onValidar(codigo);
            setCodigo("");
        } catch (err) {
            setError(err.response?.data || err.message || "No se pudo validar el código.");
        } finally {
            setProcesando(false);
        }
    }

    return (
        <form className="caja-panel caja-validar" onSubmit={enviar}>
            <h2>Validar código</h2>

            <label htmlFor="codigo-ticket">Código</label>
            <div>
                <input
                    id="codigo-ticket"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    placeholder="Código del ticket"
                    required
                />
                <button type="submit" disabled={procesando}>
                    {procesando ? "Validando..." : "Validar código"}
                </button>
            </div>

            {error && <p className="caja-error">{error}</p>}
        </form>
    );
}