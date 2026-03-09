import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";
// hook forms
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormLogin, SigninSchema } from "./LoginSchema";
// redux
import { useDispatch } from "react-redux";
import { clearResetPassword, login } from "../../../redux/auth/auth.actions";
// ui
import { Eye, EyeSlash } from "react-bootstrap-icons";
import { Col, Form, Row } from "react-bootstrap";
import { FormInputText } from "../../components/FormComponents/FormInputText";
import CustomButton from "../../components/Button/CustomButton";
import { Login } from "@mui/icons-material";
import { LoginType } from "../../../enums/login-type.enum";

interface LoginFormProps {}

const LoginForm: React.FunctionComponent<LoginFormProps> = () => {
  // state
  const dispatch: Dispatch<any> = useDispatch();

  const hasAffiliateRegistration = false; // Set to true to enable affiliate registration link
  // navigate
  let navigate = useNavigate();

  // hook-forms
  const methods = useForm<FormLogin>({
    resolver: yupResolver(SigninSchema),
  });
  const { handleSubmit, control, setValue } = methods;

  //market username
  const w_username = useWatch({
    control,
    name: "username",
  });

  React.useEffect(() => {
    if (w_username) {
      setValue("username", w_username.trim());
    }
  }, [w_username]);

  // useState
  const [password, setPassword] = React.useState("password");

  // method
  const togglePassword = () => {
    setPassword(password === "password" ? "text" : "password");
  };
  
  // useEffects
  React.useEffect(() => {
    dispatch(clearResetPassword());
  }, []);

  const onSubmit = async (data: FormLogin) => {
    await dispatch(login(data));
    let user: any;
    const _user = await localStorage.getItem("user");
    if (_user) {
      user = JSON.parse(_user);
    }
    if (user) {
      switch (user.login_type) {
        case LoginType.affiliate:
          navigate("/affiliates/dashboard");
          break;
        case LoginType.admin:
          navigate("/admin/admin-dashboard");
          break;
        case LoginType.customer:
          navigate("/dashboard");
          break;
        default:
          break;
      }
    }
  };

  return (
    <Form onSubmit={handleSubmit(onSubmit)} className="form" autoComplete="off">
      <Row>
        <Col xs={12} sm={12} md={5} lg={4} xxl={4} className="form-group">
          <FormInputText
            name="username"
            control={control}
            label="E-mail or Username"
          />
        </Col>
      </Row>
      <Row>
        <Col xs={12} sm={12} md={5} lg={4} xxl={4} className="form-group">
          <FormInputText
            name="password"
            control={control}
            label="Password"
            type={password === "password" ? "password" : "text"} 
            endAdornment={
              <span onClick={togglePassword} className="show-hide-icon">
                {password === "password" ? <EyeSlash /> : <Eye />}
              </span>
            }
          />
        </Col>
      </Row>
      <CustomButton
        variant="link"
        className="login__cta--forgot-password rl_link_btn"
        onClick={() => navigate("/reset-password/forgot-password")}
      >
        Forgot Password?
      </CustomButton>
      <Row>
        <Col md="auto">
          <CustomButton
            type="submit"
            className="btn btn-primary login__cta--signin rl-btn-primary"
          >
            Sign In
          </CustomButton>
        </Col>
        <Col>
          <CustomButton
            className="btn btn-primary login__cta--signin rl-btn-secondary"
            onClick={() => navigate("/register")}
          >
            New Account
          </CustomButton>
        </Col>
      </Row>
      { hasAffiliateRegistration && (
        <Row>
          <Col className="mt-3">
              <a href="#" className="link-primary fs-5" onClick={(e) => {
                e.preventDefault();
                navigate("/affiliate/register");
              }}>Register as an affiliate</a>
        </Col>
      </Row>)}
    </Form>
  );
};

export default LoginForm;
