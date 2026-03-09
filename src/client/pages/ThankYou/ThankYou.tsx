import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";

import Title from "../../../shared/components/Title/Title";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { Col, Row, Card } from "react-bootstrap";
import { ArrowLeft } from "react-bootstrap-icons";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import { toHoursAndMinutes } from "../../../utils/DateFormat";
import { UserProfileModel } from "../../../shared/model/UserProfile";
import { clearOrder } from "../../../redux/order/order.actions";

interface ThankYouProps { }
const ThankYou: React.FunctionComponent<ThankYouProps> = () => {
  const navigate = useNavigate();

  const ETA: number = useSelector(
    (state: RootState) => state.order.time
  );
  const selectedUser: UserProfileModel = useSelector(
    (state: RootState) => state.user.user
  );

  // state
  const dispatch: Dispatch<any> = useDispatch();

  let email = selectedUser.email;
  React.useEffect(() => {
    window.history.pushState(null, document.title, "/");
    window.addEventListener('popstate', function (event) {
      window.history.pushState(null, document.title, "/");
    });
  }, []);
  return (
    <div className="rl-thankyou-content">
      <div className="thank-you">
        <Row className="thank-you-inner">
          <Col md={6}>
            <div className="thankyou-text">
              Giving valuable time back to busy agents since 2008
            </div>

            <div className="rl-thankyou-block">
              <Row>
                <Title className="grey-tagline">
                 Estimated Appointment Duration : {toHoursAndMinutes(ETA)}
                  {/* The Photographer will need approximately <br />
                  <span>{toHoursAndMinutes(ETA)}</span> to complete this
                  appointment. */}
                </Title>
              </Row>
              <Row>
                <Title className="thank-title">
                  THANK YOU <br />
                  FOR PURCHASING
                </Title>
              </Row>
              <Row>
                <span className="orange-tagline">
                  An Email has been sent to {email}
                </span>
              </Row>
              <Row>
                <CustomButton
                  className="back-btn"
                  onClick={() => navigate("/dashboard")}
                  icon={<ArrowLeft />}
                >
                  Back to dashboard
                </CustomButton>
              </Row>
            </div>
          </Col>
          <Col md={6}>
            <Card className="card-thankyou">
              <div className="overlay"></div>
              <Card.Img
                variant="top"
                src="https://rocket-staging.s3.amazonaws.com/thank_you_banner_JPG.jpg"
              />
              <Card.Body className="cardBody-thankyou">
                <Card.Title>
                  REAL ESTATE PHOTOGRAPHY <br />& LISTING SERVICES
                </Card.Title>
                <Card.Text>
                  Giving valuable time back to busy agents since 2008
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default ThankYou;
