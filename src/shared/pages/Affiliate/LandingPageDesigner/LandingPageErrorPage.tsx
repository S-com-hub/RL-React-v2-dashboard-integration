import React from "react";
import { useNavigate } from "react-router-dom";
// ui
import Title from "../../../components/Title/Title";
import { ButtonGroup, Row, Col, Image, Container } from "react-bootstrap";
import CustomButton from "../../../components/Button/CustomButton";
import { ArrowLeft } from "react-bootstrap-icons";
import { REACT_APP_BASE_URL, REACT_APP_REDIRECT_URL } from "../../../../config";
interface LandingPageErrorPageProps {
  statusCode: number;
}

const LandingPageErrorPage: React.FunctionComponent<LandingPageErrorPageProps> = ({ statusCode }) => {
  const navigate = useNavigate();
  const logo = require("../../../../assets/img/logo.png");

  return (
    <Container>
      <div className="rl-landing-page-block">
        <div>
          <Row>
            <Col>
              <Title className="mb-5">Error Retreiving Landing Page: {statusCode}</Title>
              <Image src={logo} className="nav-brand-img" />
            </Col>
          </Row>
          <Row className="mt-4">
            <Col md={12}>
              <ButtonGroup>
                <CustomButton
                  icon={<ArrowLeft className="arrow-left" />}
                  className="back-btn custom-back-btn"
                  onClick={()=>{
                    window.parent.location.href = REACT_APP_BASE_URL;
                  }}
                >
                  Back to home
                </CustomButton>
              </ButtonGroup>
            </Col>
          </Row>
        </div>
      </div>
    </Container>
  );
};

export default LandingPageErrorPage;
