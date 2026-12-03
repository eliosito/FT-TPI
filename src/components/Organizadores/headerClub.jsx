import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import "./HeaderClub.css";
import { FaRegUserCircle } from "react-icons/fa";
import { IoSearch } from "react-icons/io5";
import { getUsuario } from "../../auth";

function HeaderClub() {
    const [location, navigate] = useLocation();
    const [usuario, setUsuario] = useState(() => getUsuario());
    const [menuAbierto, setMenuAbierto] = useState(false);
    const menuRef = useRef(null);

    // Actualiza el usuario si cambia la ruta (por ejemplo, al volver del login)
    useEffect(() => {
        setUsuario(getUsuario());
        setMenuAbierto(false);
    }, [location]);

    // Cierra el menú si hacés clic fuera del contenedor
    useEffect(() => {
        function manejarClickAfuera(e) {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setMenuAbierto(false);
            }
        }

        document.addEventListener("mousedown", manejarClickAfuera);
        return () => document.removeEventListener("mousedown", manejarClickAfuera);
    }, []);

    function cerrarSesion() {
        localStorage.removeItem("token");
        setUsuario(null);
        setMenuAbierto(false);
        navigate("/privado/login");
    }

    function irALogin() {
        setMenuAbierto(false);
        navigate("/privado/login");
    }

    return (
        <header className="club-header">
            <div className="club-container">
                <div className="club-logo">WickClub</div>

                <nav className="club-nav">
                    <Link href="/privado/">Home</Link>
                    {String(usuario?.rol).toLowerCase() === "admin" && (
                        <Link href="/admin" className="header-admin">
                            Admin
                        </Link>
                    )}
                </nav>

                <div className="club-icons">
                    <IoSearch />
                    {usuario && <span>Bienvenido {usuario.nombre}</span>}

                    <div className="club-user-wrapper" ref={menuRef}>
                        <button
                            type="button"
                            className="club-user-btn"
                            aria-label="Abrir menú de usuario"
                            aria-expanded={menuAbierto}
                            onClick={() => setMenuAbierto((prev) => !prev)}
                        >
                            <FaRegUserCircle />
                        </button>

                        {menuAbierto && (
                            <div className="club-dropdown" role="menu">
                                {usuario ? (
                                    <>
                                        <div className="club-dropdown-header">
                                            <strong>{usuario.nombre}</strong>
                                        </div>

                                        <Link
                                            href="/publico/"
                                            role="menuitem"
                                            className="club-dropdown-item club-dropdown-blue"
                                            onClick={() => setMenuAbierto(false)}
                                        >
                                            "Vista Publica"
                                        </Link>

                                        <button
                                            type="button"
                                            role="menuitem"
                                            className="club-dropdown-item club-dropdown-danger"
                                            onClick={cerrarSesion}
                                        >
                                            Cerrar sesión
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        type="button"
                                        role="menuitem"
                                        className="club-dropdown-item"
                                        onClick={irALogin}
                                    >
                                        Iniciar sesión
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}

export default HeaderClub;
