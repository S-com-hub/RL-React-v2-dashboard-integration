import React, { Dispatch } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
// redux
import { RootState } from "../../../redux/store";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../../redux/auth/auth.actions";
import { AuthState } from "../../../redux/auth/auth.reducer";
// ui
import NavbarContainer from "./NavbarContainer";
import CustomButton from "../Button/CustomButton";
import {
  Navbar,
  Image,
  ButtonGroup,
  Nav,
  Row,
  Col,
  NavDropdown,
  Form,
  Container,
  Badge,
} from "react-bootstrap";
import Logo from "../../../assets/img/logo.png";
import { ArrowLeft, CartFill, GearFill } from "react-bootstrap-icons";
import { REACT_APP_REDIRECT_URL_FAQ } from "../../../config";
import Loading from "../Spinner/Loading";

interface HeaderProps {
  type?: string;
}

const Header: React.FunctionComponent<HeaderProps> = ({ type = "default" }) => {
  // state
  const authState: AuthState = useSelector((state: RootState) => state.auth);
  const orderCount: number = useSelector(
    (state: RootState) => state.order.cartCount
  );
  const loading = useSelector((state:RootState) => state.loading.loading);

  const isLoggedIn = authState.isLoggedIn;

  const dispatch: Dispatch<any> = useDispatch();

  // navigate
  const navigate = useNavigate();
  let location = useLocation();

  // useState
  const [checkedChooseService, setCheckedChooseService] = React.useState(true);
  const [checkedPropDetails, setCheckedPropDetails] = React.useState(false);
  const [checkedConfirmOrder, setCheckedConfirmOrder] = React.useState(false);
  const [checkedChooseServiceStatus, setCheckedChooseServiceStatus] =
    React.useState(false);
  const [checkedPropDetailsStatus, setCheckedPropDetailsStatus] =
    React.useState(true);
  const [checkedConfirmOrderStatus, setCheckedConfirmOrderStatus] =
    React.useState(true);
  const [headerOrderStatus, setHeaderOrderStatus] = React.useState(true);
  let currentURL = window.location.href;

  // useEffects
  React.useEffect(() => {
    if (currentURL.indexOf("installation") > -1) {
      setCheckedChooseService(true);
      setCheckedPropDetails(false);
      setCheckedConfirmOrder(false);

      setCheckedChooseServiceStatus(false);
      setCheckedPropDetailsStatus(true);
      setCheckedConfirmOrderStatus(true);
    } else if (currentURL.indexOf("property-detail") > -1) {
      setCheckedChooseService(true);
      setCheckedPropDetails(true);
      setCheckedConfirmOrder(false);

      setCheckedChooseServiceStatus(false);
      setCheckedPropDetailsStatus(false);
      setCheckedConfirmOrderStatus(true);
    } else if (currentURL.indexOf("order-summary") > -1) {
      setCheckedChooseService(true);
      setCheckedPropDetails(true);
      setCheckedConfirmOrder(true);

      setCheckedChooseServiceStatus(false);
      setCheckedPropDetailsStatus(false);
      setCheckedConfirmOrderStatus(false);
    }
    if (currentURL.indexOf("pricing") > -1) {
      setHeaderOrderStatus(true);
    } else {
      setHeaderOrderStatus(false);
    }
  }, [currentURL]);

  let navigation: any;
  // methods
  const handleLogout = () => {
    dispatch(logout());
    navigate("/logged-out");
  };
  const handleLogoutAdmin = () => {
    dispatch(logout());
    localStorage.removeItem("user");
    navigate("/logged-out");
  };

  let brand = (
    <Navbar.Brand as={Link} to="/login" className="nav-brand">
      <Image src={Logo} className="nav-brand-img" />
    </Navbar.Brand>
  );

  switch (type) {
    case "affiliate":
      navigation = (
        <NavbarContainer
          navbarClass="dashboard-nav rl-dashboard"
          navClass="roc-navbar justify-content-end"
        >
          {isLoggedIn ? (
            <ButtonGroup className="roc-btn-group">
              <CustomButton
                className="roc-nav-link nav-logout logout rl-dashboard-button rl-btn-secondary"
                onClick={() => handleLogout()}
              >
                Log out
              </CustomButton>
            </ButtonGroup>
          ) : ('')}
        </NavbarContainer>
      );
      break;
    case "dashboard":
      navigation = (
        <NavbarContainer
          navbarClass="dashboard-nav rl-dashboard"
          navClass="roc-navbar justify-content-end"
        >
          {isLoggedIn ? (
            <ButtonGroup className="roc-btn-group">
              <CustomButton
                className="roc-nav-link nav-order rl-dashboard-button rl-btn-primary"
                onClick={() => navigate("/pricing")}
              >
                Place Order
              </CustomButton>

              <CustomButton
                className="roc-nav-link nav-logout logout rl-dashboard-button rl-btn-secondary"
                onClick={() => handleLogout()}
              >
                Log out
              </CustomButton>
            </ButtonGroup>
          ) : (
            <ButtonGroup className="roc-btn-group">
              <CustomButton
                onClick={() => navigate("/register")}
                className="roc-nav-link nav-req"
              >
                Register
              </CustomButton>
              <CustomButton
                className="roc-nav-link nav-logout logout"
                onClick={() => navigate("/login")}
              >
                Sign In
              </CustomButton>
            </ButtonGroup>
          )}
        </NavbarContainer>
      );
      break;
    case "packages":
      navigation = (
        <Navbar
          collapseOnSelect
          expand="lg"
          sticky="top"
          bg="white"
          className="packages-nav"
        >
          <Container fluid>
            <Row className="packages-nav-row">
              <Col md={12}>
                <Row className="nav-first">
                  <Col md={8} className="nav-first-col">
                    {brand}
                    <Navbar.Toggle
                      aria-controls="responsive-navbar-nav"
                      className="nav-toggler"
                    />
                  </Col>
                  <Col md={4} className="nav-first-col2">
                    <Navbar.Collapse
                      id="responsive-navbar-nav"
                      className="nav-collapse"
                    >
                      <Nav className="packages-nav-list">
                        <Nav.Link
                          as={Link}
                          to="/dashboard"
                          className="packages-nav-link"
                        >
                          MY DASHBOARD
                        </Nav.Link>
                        <Nav.Link
                          as={Link}
                          to="/pricing"
                          className={` packages-nav-link packages-nav-link-${headerOrderStatus}`}
                        >
                          ORDER
                        </Nav.Link>
                        <Nav.Link
                          as={Link}
                          to="#"
                          className="packages-nav-link"
                          onClick={() => {
                            window.parent.location.href =
                              REACT_APP_REDIRECT_URL_FAQ;
                          }}
                        >
                          FAQ
                        </Nav.Link>

                        <NavDropdown
                          className="nav-settings my-auto"
                          title={
                            <span>
                              Welcome {authState.customer.first_name} &nbsp;
                              <GearFill className="icon-setting" />
                            </span>
                          }
                          id="basic-nav-dropdown"
                        >
                          <NavDropdown.Item
                            onClick={() => navigate("/update-profile")}
                          >
                            Manage Account
                          </NavDropdown.Item>
                          {/* <NavDropdown.Divider /> */}
                          <NavDropdown.Item onClick={() => handleLogout()}>
                            Log out
                          </NavDropdown.Item>
                        </NavDropdown>
                        {/* {!location.pathname
                          .split("/")
                          .includes("thank-you") && (
                          <CustomButton
                            disabled={false}
                            className="cart-btn"
                            icon={<CartFill />}
                            onClick={() =>
                              navigate(`/pricing/summary/:id/order-summary`)
                            }
                          >
                            <Badge>{orderCount}</Badge>
                          </CustomButton>
                        )} */}
                      </Nav>
                    </Navbar.Collapse>
                  </Col>
                </Row>
              </Col>

              <Col lg={{ span: 12 }}>
                <Row className="nav-second flex_justify_center">
                  <Col lg={2} md={12} sm={2} xs={12}>
                    <Form.Group
                      className="roc-checkbox mb-md-3"
                      controlId="formBasicCheckbox"
                    >
                      <Form.Check
                        checked={checkedChooseService}
                        disabled={checkedChooseServiceStatus}
                        type="checkbox"
                        label="CHOOSE SERVICES"
                        readOnly={true}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={2}>
                    <Form.Group
                      className="roc-checkbox mb-md-3"
                      controlId="formBasicCheckbox"
                    >
                      <Form.Check
                        checked={checkedPropDetails}
                        disabled={checkedPropDetailsStatus}
                        type="checkbox"
                        label="ENTER PROPERTY DETAILS"
                        readOnly={true}
                      />
                    </Form.Group>
                  </Col>
                  {/* <Col>
                    <Form.Group
                      className="roc-checkbox mb-3"
                      controlId="formBasicCheckbox"
                    >
                      <Form.Check
                        type="checkbox"
                        label="ENTER ACCESS DETAILS"
                      />
                    </Form.Group>
                  </Col> */}
                  <Col md={2}>
                    <Form.Group
                      className="roc-checkbox mb-md-3"
                      controlId="formBasicCheckbox"
                    >
                      <Form.Check
                        checked={checkedConfirmOrder}
                        disabled={checkedConfirmOrderStatus}
                        type="checkbox"
                        label="CONFIRM ORDER"
                        readOnly={true}
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Container>
        </Navbar>
      );
      break;
    case "home":
      navigation = (
        <NavbarContainer  navbarClass="home-nav" navClass="home-navbar" >
          <Nav.Link as={Link} to="/dashboard" className="home-nav-link">
            MY DASHBOARD
          </Nav.Link>
          <Nav.Link as={Link} to="/pricing" className="home-nav-link">
            PACKAGES
          </Nav.Link>
          <Nav.Link as={Link} to="/faq" className="home-nav-link">
            FAQ
          </Nav.Link>
          <NavDropdown
            className="nav-settings"
            title={
              <span>
                Welcome Jessica &nbsp;
                <GearFill className="icon-setting" />
              </span>
            }
            id="basic-nav-dropdown"
          >
            <NavDropdown.Item href="#action/3.1">
              Manage Account
            </NavDropdown.Item>
            <NavDropdown.Item href="#action/3.3">
              Payment Method
            </NavDropdown.Item>
            {/* <NavDropdown.Divider /> */}
            <NavDropdown.Item onClick={() => handleLogout()}>
              Logout
            </NavDropdown.Item>
          </NavDropdown>
        </NavbarContainer>
      );
      break;
    case "admin":
      navigation = (
        <NavbarContainer
          navbarClass="dashboard-nav reset-pwd-nav"
          logoClass="reset-pwd-nav__brand__image"
        >
          <ButtonGroup>
            <CustomButton
              className="rl-btn-secondary"
              onClick={() => handleLogoutAdmin()}
            >
              Logout
            </CustomButton>
          </ButtonGroup>
        </NavbarContainer>
      );
      break;
    case "auth":
      navigation = (
        <NavbarContainer
          navbarClass="home-nav new"
          navClass="home-navbar"
          textLogo={true}
          textLogoContent="Add Now & Save"
        >
          <Nav.Link as={Link} to="/dashboard" className="home-nav-link">
            <ArrowLeft className="mx-2" />
            Back to Home
          </Nav.Link>
        </NavbarContainer>
      );
      break;
    default:
      navigation = (
        <NavbarContainer
          navbarClass="dashboard-nav reset-pwd-nav"
          withNav={false}
          logoClass="reset-pwd-nav__brand__image"
        ></NavbarContainer>
      );
      break;
  }
  return <>{navigation}<Loading loading={loading}/></>;
};

export default Header;
