import React, { Dispatch } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
// hook-forms
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormSetNewPassword, NewPasswordSchema } from "./ResetPasswordSchema";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import { clearResetPassword, setNewPassword } from "../../../redux/auth/auth.actions";
// model
import { ResetPasswordRequestModel } from "../../../shared/model/ResetPasswordRequest";
// ui
import { ButtonGroup, Col, Form, Row } from "react-bootstrap";
import { ArrowLeft, Eye, EyeSlash, KeyFill } from "react-bootstrap-icons";
import Title from "../../../shared/components/Title/Title";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { toast } from "react-toastify";

interface PasswordResetSuccessProps {}

const PasswordResetSuccess: React.FunctionComponent<
  PasswordResetSuccessProps
> = () => {
  // state
  const dispatch: Dispatch<any> = useDispatch();

  const userId: number | null = useSelector(
    (state: RootState) => state.auth.userId
  );
  const email: string | null = useSelector(
    (state: RootState) => state.auth.resetPasswordEmail
  );
  const userType: string | null = useSelector(
    (state: RootState) => state.auth.resetPasswordUserType
  );
  // navigate
  let navigate = useNavigate();

  // hook-forms
  const methods = useForm<FormSetNewPassword>({
    resolver: yupResolver(NewPasswordSchema),
  });

  const { handleSubmit, control } = methods;

  const [eye, setEye] = React.useState(true);
  const [password, setPassword] = React.useState("password");
  const togglePassword = () => {
    if (password === "password") {
      setPassword("text");
      setEye(false);
    } else {
      setPassword("password");
      setEye(true);
    }
  };
  const onSubmit = async (data: FormSetNewPassword) => {
    toast.dismiss();
    let resetPasswordRequestData: ResetPasswordRequestModel = {
      userId,
      email,
      newPassword: data.password,
      userType: userType,
    };
    let regMesasage;
    try {
      regMesasage = await dispatch(setNewPassword(resetPasswordRequestData));
      if (regMesasage === "success") {
        toast.success(`Password of  ${email} reset successfully`);
        navigate("/reset-password/reset-password-success");
        await dispatch(clearResetPassword())
      }
    } catch (error) {
      toast.warning(error, { autoClose: false });
    }
  };
  
  return (
    <>
      <div className="rl_forgotpassword_section">
        <Row>
          <Col md={12} className="rl_back_login">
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
        <Title icon={<KeyFill />} className="modal-title">
          Create new password
        </Title>
        <span className="sub-para mb-4">
          Your password must be different to previously used passwords and must
          be at least 6 characters.
        </span>
        <Form
          onSubmit={handleSubmit(onSubmit)}
          className="form"
          autoComplete="off"
        >
          <Form.Group className="mb-2">
            <Row>
              <Col
                lg={3}
                md={3}
                sm={12}
                xs={12}
                className="form-group text-start"
              >
                <FormInputText
                  name="password"
                  label="Create New Password"
                  control={control}
                  type={password}
                  endAdornment={
                    <span onClick={togglePassword} className="show-hide-icon">
                      {eye ? <EyeSlash /> : <Eye />}
                    </span>
                  }
                />
              </Col>
            </Row>
          </Form.Group>
          <Form.Group className="mb-3">
            <Row>
              <Col
                lg={3}
                md={3}
                sm={12}
                xs={12}
                className="form-group text-start"
              >
                <FormInputText
                  name="confirmPassword"
                  label="Confirm New Password"
                  control={control}
                  type={password}
                  endAdornment={
                    <span onClick={togglePassword} className="show-hide-icon">
                      {eye ? <EyeSlash /> : <Eye />}
                    </span>
                  }
                />
              </Col>
            </Row>
          </Form.Group>
          <Form.Group className="mb-3">
            <Row>
              <Col>
                <ButtonGroup>
                  <CustomButton className="rl-btn-primary" type="submit">
                    Reset Password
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

export default PasswordResetSuccess;
