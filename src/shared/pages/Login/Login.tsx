import * as React from "react";
import Logo from "../../../assets/img/logo.png";
import Title from "../../components/Title/Title";
import CustomButton from "../../components/Button/CustomButton";
import { ButtonGroup, Col, Container, Row, Image } from "react-bootstrap";
import LoginForm from "./LoginForm";
import { ArrowLeft } from "react-bootstrap-icons";
import { REACT_APP_REDIRECT_URL } from "../../../config";

interface LoginPageProps {}

interface LoginPageState {}

class LoginPage extends React.Component<LoginPageProps, LoginPageState> {
  constructor(props: LoginPageProps) {
    super(props);
    this.state = {};
  }

  render() {
    return (
      <>
        <Container fluid className="rl-login-section">
          <Row className="loginPage__leftbg rl_login_block">
            <Col
              md={4}
              xxl={5}
              className="login-page__body__hero-img-container d-md-block"
            >
              <Image
                className="left-banner"
                src="https://listerimages.s3.us-west-1.amazonaws.com/img/rl-samples/Login+Screen.jpg"
                fluid
              />
            </Col>
            <Col md={8} xxl={7} className="my-md-auto auth-form">
              <Row>
                <Col md={12} className="rl_back_login">
                <ButtonGroup>
                  <CustomButton
                    icon={<ArrowLeft className="arrow-left" />}
                    className="back-btn rl-back-btn"
                    onClick={()=>{
                      window.parent.location.href = REACT_APP_REDIRECT_URL;
                    }}
                  >
                    Back to Home
                  </CustomButton>
                </ButtonGroup>
              </Col>
              <Col md={12}>
                <div>
                  <Title className="home-subtitle text-start">
                    Welcome to{" "}
                  </Title>
                  <Image
                    src={Logo}
                    className="login-page__body__login-form--logo"
                  />
                </div>
                <LoginForm />
              </Col>
              </Row>
              </Col>
          </Row>
        </Container>
      </>
    );
  }
}

export default LoginPage;
