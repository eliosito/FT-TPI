import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import "./Header.css";

import { FaRegUserCircle } from "react-icons/fa";
import { LuShoppingCart } from "react-icons/lu";
import { IoSearch } from "react-icons/io5";
import { getUsuario } from "../../auth";


import { useCarrito } from "../../context/CartContext";

function Header() {

    const { carrito } = useCarrito()

    const cantidadCarrito = carrito.reduce(
        (total, item) => total + item.cantidad,
        0
    );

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
        navigate("/publico/login");
    }

    function irALogin() {
        setMenuAbierto(false);
        navigate("/publico/login");
    }

    return (
        <header className="wick-header">
            <div className="header-container">
                <div className="header-logo">WickHub</div>

                <nav className="header-nav">
                    <Link href="/">Home</Link>
                    <Link href="/publico/publicaciones">Publicaciones</Link>
                    <Link href="/publico/rastro">Mi rastro</Link>
                    {String(usuario?.rol).toLowerCase() === "admin" && (
                        <Link href="/admin" className="header-admin">
                            Admin
                        </Link>
                    )}

                </nav>

                <div className="header-icons">
                    <Link
                        href="/publico/carrito"
                        className="header-carrito"
                        aria-label={`Abrir carrito, ${cantidadCarrito} entradas`}
                    >
                        <LuShoppingCart />
                        {cantidadCarrito > 0 && (
                            <span className="header-carrito-contador">{cantidadCarrito}</span>
                        )}
                    </Link>
                    <IoSearch />
                    {usuario && <span>Bienvenido {usuario.nombre}</span>}

                    <div className="user-menu-wrapper" ref={menuRef}>
                        <button
                            type="button"
                            className="user-icon-btn"
                            aria-label="Abrir menú de usuario"
                            aria-expanded={menuAbierto}
                            onClick={() => setMenuAbierto((prev) => !prev)}
                        >
                            <FaRegUserCircle />
                        </button>

                        {menuAbierto && (
                            <div className="user-dropdown" role="menu">
                                {usuario ? (
                                    <>
                                        <div className="user-dropdown-header">
                                            <strong>{usuario.nombre}</strong>
                                        </div>

                                        <Link
                                            href="/privado/"
                                            role="menuitem"
                                            className="user-dropdown-item blue"
                                            onClick={() => setMenuAbierto(false)}
                                        >
                                            Panel de control
                                        </Link>

                                        {!usuario.socio && (
                                            <Link
                                                href="/publico/membresia"
                                                role="menuitem"
                                                className="user-dropdown-item blue"
                                                onClick={() => setMenuAbierto(false)}
                                            >
                                                Hazte socio
                                            </Link>
                                        )}

                                        <button
                                            type="button"
                                            role="menuitem"
                                            className="user-dropdown-item danger"
                                            onClick={cerrarSesion}
                                        >
                                            Cerrar sesión
                                        </button>
                                    </>

                                ) : (
                                    <button
                                        type="button"
                                        role="menuitem"
                                        className="user-dropdown-item"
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

export default Header;