import { createPortal } from "react-dom";
import "./Modal.css";

function Modal({ abierto, onCerrar, children }) {
    if (!abierto) return null;

    return createPortal(
        <div className="modal-fondo" onClick={onCerrar}>
            <div className="modal-caja" onClick={(e) => e.stopPropagation()}>
                {children}
            </div>
        </div>,
        document.body // para que se muestre en el body
    );
}

export default Modal;