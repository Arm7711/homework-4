import React from "react";
import { createPortal } from "react-dom";
import classnames from "classnames";

export default function Modal({ isActive, children, onClose }) {
    
    return createPortal(
        <div className={classnames("modal__overlay", { active: isActive })} onClick={onClose}>
            <div className="backdrop" />
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal__panel">
                    <button className="modal__close" onClick={onClose}>
                        ×
                    </button>
                </div>
                <div className="modal__content">{children}</div>
            </div>
        </div>,
        document.getElementById("root")
    );
}
