import { useState, useEffect } from "react";
import { LuUser } from "react-icons/lu";
import { traerMiembros } from "../../../services/organizaciones";
import ModalAgregarMiembro from "../../../components/Organizadores/ModalAgregarMiembro";
import { ROLES_PERSONAL } from "../../../constants/roles";
import "./OrganizacionCuentas.css";
import { useParams } from "wouter";

export default function OrgCuentas() {
     const { id } = useParams();
    
    const [miembros, setMiembros] = useState([]);
    const [modalAbierto, setModalAbierto] = useState(false);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    async function cargar() {
        try {
            setMiembros(await traerMiembros(id));
            setError(null);
        } catch (err) {
            console.error(err.response?.status, err.response?.data);

            if (err.response?.status === 403) {
                setError("Solo el dueño puede gestionar el personal");
            } else {
                setError("No se pudo cargar el personal");
            }
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        cargar();
    }, [id]);

    return (
        <section className="cuentas">

            <h2 className="cuentas-titulo">Gestión de RPP</h2>

            <div className="cuentas-acciones">
                <button
                    type="button"
                    className="cuentas-agregar"
                    onClick={() => setModalAbierto(true)}
                >
                    <span>agregar correo</span>
                    <span>+</span>
                </button>
            </div>

            <h3 className="cuentas-subtitulo">Personal registrado</h3>

            {cargando && <p className="cuentas-mensaje">Cargando...</p>}
            {error && <p className="cuentas-mensaje cuentas-error">{error}</p>}

            {!cargando && !error && miembros.length === 0 && (
                <p className="cuentas-mensaje">Todavía no agregaste a nadie del personal</p>
            )}

            <div className="cuentas-grid">
                {miembros.map((miembro) => (
                    <article key={miembro.id_usuario} className="cuentas-tarjeta">

                        <div className="cuentas-lateral">
                            <div className="cuentas-avatar">
                                <LuUser />
                            </div>
                            <span className="cuentas-rol">
                                {ROLES_PERSONAL[miembro.rol_id] ?? "Sin rol"}
                            </span>
                        </div>

                        <div className="cuentas-datos">
                            <h4 className="cuentas-nombre">
                                {miembro.nombre} {miembro.apellido}
                            </h4>
                            <p className="cuentas-email">{miembro.email}</p>
                        </div>

                    </article>
                ))}
            </div>

            {modalAbierto && (
                <ModalAgregarMiembro
                    idOrg={id}
                    onCerrar={() => setModalAbierto(false)}
                    onCreada={() => {
                        cargar();                   // vuelve a pedir la lista
                        setModalAbierto(false);     // cierra el modal
                    }}
                />
            )}

        </section>
    );
}