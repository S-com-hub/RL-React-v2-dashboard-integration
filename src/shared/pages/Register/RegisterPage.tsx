import * as React from "react";
import RegistrationForm from "./RegistrationForm";
import Title from "../../../shared/components/Title/Title";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { ButtonGroup, Col, Container, Row, Image } from "react-bootstrap";
import { ArrowLeft, PersonFill } from "react-bootstrap-icons";
import { REACT_APP_REDIRECT_URL } from "../../../config";

interface RegisterPageProps {}

interface RegisterPageState {}

class RegisterPage extends React.Component<
  RegisterPageProps,
  RegisterPageState
> {
  constructor(props: RegisterPageProps) {
    super(props);
    this.state = {};
  }
  render() {
    return (
      <>
        <Container fluid>
          <Row className="registerPage__leftbg rl_register_block">
            <Col md={4} className="d-none d-md-block">
              <Image
                src="https://listerimages.s3.us-west-1.amazonaws.com/img/rl-samples/Login+Screen.jpg"
                fluid
                className="left-banner"
              />
            </Col>
            <Col md={8} className="my-md-auto auth-form">
              <div className="rl-register-content">
                <Col md={12} className="rl_back_signup">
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
              <Col md={10}>
                <Title icon={<PersonFill />} className="home-subtitle">
                  Register an Account
                </Title>
                <RegistrationForm />
              </Col>
              </div>
            </Col>
          </Row>
        </Container>
      </>
    );
  }
}

export default RegisterPage;
