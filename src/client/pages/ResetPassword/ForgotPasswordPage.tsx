import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";
// hook-forms
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormResetPassword, ResetPasswordSchema } from "./ResetPasswordSchema";
// redux
import { useDispatch, useSelector } from "react-redux";
import { changePassword } from "../../../redux/auth/auth.actions";
import { RootState } from "../../../redux/store";
// ui
import Title from "../../../shared/components/Title/Title";
import { ButtonGroup, Col, Form, Row } from "react-bootstrap";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import CustomButton from "../../../shared/components/Button/CustomButton";
// icons
import { ArrowLeft, LockFill } from "react-bootstrap-icons";
import { toast } from "react-toastify";

interface ForgotPasswordPageProps {}

const ForgotPasswordPage: React.FunctionComponent<
  ForgotPasswordPageProps
> = () => {
  // state
  const dispatch: Dispatch<any> = useDispatch();
  // navigate
  let navigate = useNavigate();

  // hook-forms
  const methods = useForm<FormResetPassword>({
    resolver: yupResolver(ResetPasswordSchema),
  });

  const { handleSubmit, control, setValue, watch } = methods;

  // submit forgot password
  const onSubmit = async (data: FormResetPassword) => {
    let regMesasage;
    try {
      toast.dismiss();
      regMesasage = await dispatch(changePassword(data.email));
      if (regMesasage === "success") {
        toast.success(`Confirmation email sent to ${data.email} successfully`);
        navigate("/reset-password/check-mail");
      } else if (regMesasage.to_email) {
        toast.success(`Confirmation email sent to ${regMesasage.to_email} successfully`);
        navigate("/reset-password/check-mail");
      }
      // Handle success
    } catch (error) {
      // Handle failure or unexpected errors
      toast.warning(error, { autoClose: false });
    }
  };
  return (
    <span className="reset-password mdl-py-5 rl_reset_password rl_forgotpassword_section">
      <Title icon={<LockFill />} className="modal-title">
        <p>Forgot Password ?</p>
      </Title>
      <span className="sub-para mb-4">
        No worries, we will send you a password reset link
      </span>
      <Form
        onSubmit={handleSubmit(onSubmit)}
        className="form"
        autoComplete="off"
      >
        <Form.Group className="mb-3">
          <Row>
            <Col
              lg={3}
              md={12}
              sm={12}
              xs={12}
              className="form-group text-start rl-asterisk-input"
            >
              <FormInputText
                name="email"
                label="Email or Username"
                placeholder="Enter Your Email or Username"
                control={control}
              />
            </Col>
          </Row>
        </Form.Group>
        <Form.Group className="mb-3">
          <Row>
            <Col>
              <ButtonGroup>
                <CustomButton type="submit" className="btn btn-primary rl-btn-primary">
                  Send Confirmation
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
    </span>
  );
};

export default ForgotPasswordPage;
