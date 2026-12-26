import React from "react";
import Modal from "../Modal/Modal";
import Button from "../Button/Button";
export default function SuccessModal({ open, title = "Saved successfully", message = "Your changes have been saved.", onClose }) {
  return <Modal open={open} onClose={onClose} title={title} size="sm" className="admin-modal-white">
    <div className="admin-success-modal">
      <div className="admin-success-modal__icon"><i className="bi bi-check-lg"/></div>
      <p>{message}</p>
      <div className="d-flex justify-content-end"><Button onClick={onClose}>Done</Button></div>
    </div>
  </Modal>;
}
