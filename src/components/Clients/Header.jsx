import { Link } from "wouter";
import "./Header.css";

import { FaRegUserCircle } from "react-icons/fa";
import { LuShoppingCart } from "react-icons/lu";
import { IoSearch } from "react-icons/io5";
import { useLocation } from "wouter";
import { getUsuario } from "../../auth";


import { useCarrito } from "../../context/CartContext";

function Header() {

    const { carrito } = useCarrito()
    const [, navigate] = useLocation();
    const usuario = getUsuario();

    const cantidadCarrito = carrito.reduce(
        (total, item) => total + item.cantidad,
        0
    );

    function CerrarSesion() {
        localStorage.removeItem("token");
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

                    {usuario ? (
                        <button type="button" onClick={CerrarSesion}>
                            Cerrar sesión
                        </button>
                    ) : (
                        <button type="button" onClick={() => navigate("/publico/login")}>
                            Iniciar sesión
                        </button>
                    )}

                    <Link
                        href={usuario?.socio ? "/privado/" : "/publico/membresia"}
                        className="header-cta"
                    >
                        {usuario?.socio ? "Panel de control" : "Hazte socio"}
                    </Link>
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
                    <FaRegUserCircle />
                </div>
            </div>
        </header>
    );
}

export default Header;
