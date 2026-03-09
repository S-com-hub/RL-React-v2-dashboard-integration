import React from 'react';
import { Modal } from 'react-bootstrap';
import { Button, CircularProgress, Typography } from '@mui/material';
import { CustomModal } from '../Modal/CustomModal';

interface ConfirmationDialogProps {
    show: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message?: string;
    confirmText?: string;
    confirmButtonClass?: string;
    isLoading?: boolean;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    children?: React.ReactNode;
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
    show,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    confirmButtonClass = 'appt-action-btn btn-cancel',
    isLoading = false,
    size = 'md',
    children
}) => {
    return (
        <CustomModal
            showConfirmCallToAction={true}
            show={show}
            close={onClose}
            footer={false}
            header={true}
            headerTitle={title}
            size={size}
            className="rl-custom-modal"
        >
            <Modal.Body>
                {isLoading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
                        <CircularProgress />
                    </div>
                ) : (
                    <>
                        {message && (
                            <Typography variant="h5" className="mb-3">
                                {message}
                            </Typography>
                        )}

                        {children}

                        <div className="cancel-btn-container">
                            <Button
                                variant="contained"
                                size="large"
                                className={confirmButtonClass}
                                onClick={onConfirm}
                            >
                                {confirmText}
                            </Button>
                        </div>
                    </>
                )}
            </Modal.Body>
        </CustomModal>
    );
};

export default ConfirmationDialog;
