import * as React from "react";
import AffiliateRegistrationForm from "../../../client/pages/RegisterAffiliate/AffiliateRegistrationForm";
import Title from "../../../shared/components/Title/Title";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { ButtonGroup, Col, Container, Row, Image } from "react-bootstrap";
import { ArrowLeft, PersonFill } from "react-bootstrap-icons";
import { REACT_APP_REDIRECT_URL } from "../../../config";

interface RegisterAffiliatePageProps {}

interface RegisterAffiliatePageState {}

class RegisterAffiliatePage extends React.Component<
  RegisterAffiliatePageProps,
  RegisterAffiliatePageState
> {
  constructor(props: RegisterAffiliatePageProps) {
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
              <Col md={12}>
                <Title icon={<PersonFill />} className="home-subtitle">
                  Register as an Affiliate
                </Title>
                <AffiliateRegistrationForm />
              </Col>
              </div>
            </Col>
          </Row>
        </Container>
      </>
    );
  }
}

export default RegisterAffiliatePage;
