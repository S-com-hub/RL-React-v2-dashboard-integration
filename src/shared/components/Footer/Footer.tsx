import * as React from "react";
import { Container, Nav, Navbar } from "react-bootstrap";
import { useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import {
  selectCurrentUser,
  selectCurrentUserRole,
} from "../../../redux/auth/auth.selectors";
import SocialBar from "./SocialIconBar/SocialBar";
import { REACT_APP_REDIRECT_URL } from "../../../config";

interface FooterProps {}

const Footer: React.FunctionComponent<FooterProps> = () => {
  const currentUser = useSelector(selectCurrentUser);
  const currentUserRole = useSelector(selectCurrentUserRole);

  const [user, setUser] = React.useState("withoutUser");
  React.useEffect(() => {
    if (currentUser) {
      setUser("rl-user-footer");
    } else {
      setUser("rl-withoutuser-footer");
    }
  }, [currentUser]);

  return (
    <div className={user}>
      {currentUserRole === "admin" ||
      currentUserRole === "super_admin" ||
      currentUserRole === "owner" ? null : (
        <Navbar
          bg="light"
          className="footer__navigation rl_footer_nav"
        >
          <Container className="footer__container me-auto justify-content-center">
            <Nav className="footer__list">
              <Nav.Link as={Link} to="#" className="footer__item">
                CONTACT US
                <span>|</span>
              </Nav.Link>

              <Nav.Link
                as={Link}
                to="#"
                className="footer__item"
                href="#features"
              >
                PRIVACY POLICY
                <span>|</span>
              </Nav.Link>

              <Nav.Link
                onClick={()=>{
                  window.parent.location.href = `${REACT_APP_REDIRECT_URL}/terms`;
                }}
                as={Link}
                to="#"
                className="footer__item"
                href="#pricing"
              >
                TERMS &amp; CONDITIONS
              </Nav.Link>
            </Nav>
            <SocialBar />
          </Container>
        </Navbar>
      )}
    </div>
  );
};

export default Footer;
