import "./Modal.css";

function Modal({ abierto, onCerrar, variante = "Normal", children }) {
    if (!abierto) return null;

    return (
        <div className={`modal-fondo modal-fondo--${variante}`} onClick={onCerrar}>
            <div className={`modal-caja modal-caja--${variante}`} onClick={(e) => e.stopPropagation()}>
                {children}
            </div>
        </div>
    );
}
export default Modal;