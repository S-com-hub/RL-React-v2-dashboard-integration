import * as React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
// redux
import { useDispatch } from "react-redux";
import { Dispatch } from "react";
import { emailVerification } from "../../../redux/auth/auth.actions";
// ui
import { Modal } from "react-bootstrap";
import { Exclamation, Check } from "react-bootstrap-icons";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import Title from "../../../shared/components/Title/Title";
import { toast } from "react-toastify";
import { LoginType } from "../../../enums/login-type.enum";

interface VerificationProps {}

const Verification: React.FunctionComponent<VerificationProps> = () => {
  // state
  const dispatch: Dispatch<any> = useDispatch();
 
  // navigate
  let navigate = useNavigate();
  // useState
  const [verified, setVerified] = React.useState(false);
  const [searchParams] = useSearchParams();

  const [showModalEmailVerification, setShowModalEmailVerification] =
    React.useState(true);

  const toggleModalEmailVerification = () => {
    setShowModalEmailVerification((v) => !v);
  };

  const emailValidationHandler = async (token: string, id: string, userType?: string) => {
    let regMesasage;
    try {
      regMesasage = await dispatch(emailVerification(token, +id, userType));
      if (regMesasage === "success") {
        toast.success(`verified successfully`);
        setVerified(true);
        navigate("/reset-password/set-new-password");
      } else {
        navigate("/reset-password/check-mail");
      }
      // Handle success
    } catch (error) {
      toast.warning(error, { autoClose: false });
    }
  };

  const token = searchParams.get("token");
  const id = searchParams.get("id");
  const userType = searchParams.get("user_type");

  React.useEffect(() => {
    // Call emailValidationHandler only once when the component mounts
    if (token && id) {
      emailValidationHandler(token, id, userType);
    }
  }, []);

  return (
    <CustomModal
      showConfirmCallToAction={true}
      show={showModalEmailVerification}
      close={toggleModalEmailVerification}
      footer={false}
      header={false}
      headerTitle=""
    >
      <Modal.Body className="reset-password reset-pwd-modal">
        {verified ? (
          <>
            <Check className="modal-icon" />
            <Title className="modal-title">VERIFIED</Title>
          </>
        ) : (
          <>
            <Exclamation className="modal-icon" />
            <Title className="modal-title">EMAIL VERIFICATION</Title>
          </>
        )}
      </Modal.Body>
    </CustomModal>
  );
};

export default Verification;
