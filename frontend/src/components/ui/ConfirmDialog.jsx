import React from 'react';
import Modal from './Modal';
import Button from './Button';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, type = 'danger', loading = false }) => {
  const colorMap = {
    danger:  'btn-danger',
    warning: 'btn-warning',
    primary: 'btn-primary',
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <p className="text-neutral-600 mb-6">{message}</p>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button 
          variant={type} 
          onClick={onConfirm} 
          loading={loading}
        >
          Confirmar
        </Button>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
