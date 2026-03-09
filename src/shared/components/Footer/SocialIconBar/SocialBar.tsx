import React from "react";
import { ButtonGroup, Col } from "react-bootstrap";
import {
  ArrowUpCircleFill,
  Facebook,
  Instagram,
  Twitter,
} from "react-bootstrap-icons";
import CustomButton from "../../Button/CustomButton";
interface SocialBarProps {}

const SocialBar: React.FunctionComponent<SocialBarProps> = () => {
  //   const [showGoTop, setShowGoTop] = React.useState(false);

  //   const handleVisibleButton = () => {
  //     setShowGoTop(window.pageYOffset > 50);
  //   };

  const handleScrollUp = () => {
    window.scrollTo({ left: 0, top: 0, behavior: "smooth" });
  };

  //   React.useEffect(() => {
  //     window.addEventListener("scroll", handleVisibleButton);
  //   }, []);

  const onClickHandleFB = () => {
    location.href = "https://www.facebook.com/rocketlister/";
  };
  const onClickHandleTwitter = () => {
    location.href = "https://twitter.com/rocket_lister?lang=en";
  };
  const onClickHandleInstagram = () => {
    location.href = "https://www.instagram.com/rocket_lister/?hl=en";
  };

  return (
    <>
      <ButtonGroup className="footer-social">
        <Col className="social-only">
          <CustomButton
            icon={<Twitter />}
            onClick={onClickHandleTwitter}
            className="footer-social-link"
          ></CustomButton>

          <CustomButton
            icon={<Instagram />}
            onClick={onClickHandleInstagram}
            className="footer-social-link"
          ></CustomButton>

          <CustomButton
            onClick={onClickHandleFB}
            icon={<Facebook />}
            className="footer-social-link"
          ></CustomButton>
        </Col>
        <CustomButton
          icon={<ArrowUpCircleFill />}
          onClick={handleScrollUp}
          className="footer-arrow-up"
        ></CustomButton>
      </ButtonGroup>
    </>
  );
};

export default SocialBar;
