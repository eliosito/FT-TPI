import { useState } from "react";
import Modal from "../Modal";
import { agregarMiembro } from "../../services/organizaciones";
import { ROLES_PERSONAL } from "../../constants/roles";
import "./ModalAgregarMiembro.css";

export default function ModalAgregarMiembro({ idOrg, onCerrar, onCreada }) {
    const roles = Object.entries(ROLES_PERSONAL);

    const [email, setEmail] = useState("");
    const [rolId, setRolId] = useState(roles[0][0]);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState("");

    async function enviar(e) {
        e.preventDefault();
        setEnviando(true);
        setError("");

        try {
            await agregarMiembro(idOrg, {
                email: email.trim(),
                rol_id: Number(rolId),
            });

            onCreada();   // avisa al padre: "ya se agregó"
        } catch (err) {
            console.error(err.response?.status, err.response?.data);

            // el backend responde textos claros: "No existe un usuario...", "Ese usuario ya pertenece..."
            if (typeof err.response?.data === "string") {
                setError(err.response.data);
            } else {
                setError("No se pudo agregar al miembro. Intentá de nuevo.");
            }
        } finally {
            setEnviando(false);
        }
    }

    return (
        <Modal abierto={true} onCerrar={onCerrar}>
            <form className="modalM-form" onSubmit={enviar}>

                <div className="modalM-header">
                    <h3>Agregar personal</h3>
                    <p>La persona tiene que estar registrada en la plataforma</p>
                </div>

                <label className="modalM-campo">
                    <span>Correo</span>
                    <input
                        type="email"
                        placeholder="persona@correo.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </label>

                <label className="modalM-campo">
                    <span>Rol</span>
                    <select value={rolId} onChange={(e) => setRolId(e.target.value)}>
                        {roles.map(([id, nombre]) => (
                            <option key={id} value={id}>
                                {nombre}
                            </option>
                        ))}
                    </select>
                </label>

                {error && <p className="modalM-error">{error}</p>}

                <div className="modalM-footer">
                    <button type="button" className="modalM-cancelar" onClick={onCerrar}>
                        Cancelar
                    </button>
                    <button type="submit" className="modalM-enviar" disabled={enviando}>
                        {enviando ? "Agregando..." : "Agregar"}
                    </button>
                </div>

            </form>
        </Modal>
    );
}