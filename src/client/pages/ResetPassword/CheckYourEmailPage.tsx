import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";
// redux
import { useSelector, useDispatch } from "react-redux";
import { changePassword, clearResetPassword } from "../../../redux/auth/auth.actions";
import { RootState } from "../../../redux/store";

// ui
import CustomButton from "../../../shared/components/Button/CustomButton";
import Title from "../../../shared/components/Title/Title";
import { ButtonGroup, Col, Form, Row } from "react-bootstrap";
import { ArrowLeft, EnvelopeFill } from "react-bootstrap-icons";
import { toast } from "react-toastify";

interface CheckMailPageProps {}

const CheckMailPage: React.FunctionComponent<CheckMailPageProps> = () => {
  // state
  const dispatch: Dispatch<any> = useDispatch();
  const userEmail: string = useSelector(
    (state: RootState) => state.auth.resetPasswordEmail
  );

  const navigate = useNavigate();

  const resendConfirmationHandler = async () => {
    let regMesasage;
    try {
      regMesasage = await dispatch(changePassword(userEmail));
      if (regMesasage === "success") {
        toast.success(`Confirmation email re-sent to ${userEmail} successfully`);
   
        navigate("/reset-password/check-mail");
      }
      // Handle success
    } catch (error) {
      // Handle failure or unexpected errors
      toast.warning(error, { autoClose: false });
    }
  };

  return (
    <>
      <div className="custom_checkmail_section rl_forgotpassword_section">
        <Title icon={<EnvelopeFill />} className="modal-title">
          Check your email.
        </Title>
        <span className="sub-para">
          We sent a password reset link to<span className="rl-emailtext">&nbsp;{userEmail}</span>
        </span>
        <Form className="form" autoComplete="off">
          <Form.Group className="mb-3 mt-4">
            <Row className="rl-btn-resend">
              <Col xs={12} sm={12} md={5} lg={5}>
                <ButtonGroup>
                  <CustomButton onClick={resendConfirmationHandler} className="btn btn-primary rl-btn-primary">
                    Resend Confirmation
                  </CustomButton>
                </ButtonGroup>
              </Col>
            </Row>
            <Row className="forogt_back_link">
              <Col>
                <ButtonGroup>
                  <CustomButton
                    icon={<ArrowLeft className="arrow-left" />}
                    className="back-btn rl-back-btn"
                    onClick={() => navigate("/")}
                  >
                    Back to Home
                  </CustomButton>
                </ButtonGroup>
              </Col>
            </Row>
          </Form.Group>
        </Form>
      </div>
    </>
  );
};

export default CheckMailPage;
