import React from "react";
import { Card, Col, Row } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import CustomButton from "../../../shared/components/Button/CustomButton";
import Title from "../../../shared/components/Title/Title";
import { AdvertisementModel } from "../../../shared/model/Advertisement";
import { AnnouncementModel } from "../../../shared/model/Announcement";

interface BannerCardProps {
  advertisementData?: AdvertisementModel;
  announcementData?: AnnouncementModel;
}

const BannerCard: React.FunctionComponent<BannerCardProps> = ({
  advertisementData,
  announcementData,
}) => {
  const navigate = useNavigate();

  return (
    <Row className="banner">
      {announcementData ? (
        <Col md={7} className="banner__text-box">
          <div className="card shadow-sm">
            <Title className="banner__text-box--title">
              {announcementData.title}
            </Title>
            <p className="rl-banner-desc">{announcementData.message}</p>
          </div>
        </Col>
      ) : null}
      {advertisementData ? (
        <Col md={5} className="banner__image-box rl-banner-img-box">
          <div className="card shadow-sm">
            <Card>
              <Row>
                <Col>
                  <Card.Img
                    variant="top"
                    className="offer-image"
                    src={advertisementData.image_url}
                  />
                  <Card.Body>
                    <Card.Title> {advertisementData.title}</Card.Title>

                    <CustomButton
                      onClick={() => navigate("/pricing")}
                      className="mt-2 mb-0 rl-btn-primary"
                    >
                      Order Now
                    </CustomButton>
                    {/* <div className="offer-value d-flex">
                        <p className="actual-price">
                          <span>$</span>115
                        </p>
                        <p className="duplicate-price">
                          <span>$ </span>12
                        </p>
                      </div> */}
                  </Card.Body>

                  <div className="overlay-img"></div>
                </Col>
              </Row>
            </Card>
          </div>
        </Col>
      ) : null}
    </Row>
  );
};

export default BannerCard;
