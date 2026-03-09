import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";
// redux
import { useDispatch, useSelector } from "react-redux";
import { getCurrentUserRole } from "../../../redux/auth/auth.actions";
// ui
import CustomButton from "../../../shared/components/Button/CustomButton";
import { Col, Container, Row, Form, Modal } from "react-bootstrap";
import { Eye, EyeSlash, PencilFill, PersonCircle } from "react-bootstrap-icons";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  AdminSchemaUpdate,
  FormAdmin,
} from "../AdminDashboard/AdminDashboardSchema";
import { phoneNumberRawFormat } from "../../../utils/TextFormat";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { selectCurrentUser } from "../../../redux/auth/auth.selectors";
import {
  getAdminById,
  updateLoginAdminUser,
} from "../../../redux/admin/admin.actions";
import { selectAdminById } from "../../../redux/admin/admin.selectors";
import { splitOnSpace } from "../../../utils/Split";
import { formatPhoneNumber } from "../../../utils/Validations";
import Title from "../../../shared/components/Title/Title";
import Avatar from "../../../shared/components/Avatar/Avatar";

import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import ImageUpload from "../../../shared/components/ImageUpload/ImageUpload";
import { AdminUpdateProfileSchema } from "./AdminUpdateProfileSchema";
import { toTitleCase } from "../../../utils/TitleCase";

interface AdminUpdateProfileProps { }

const AdminUpdateProfile: React.FunctionComponent<
  AdminUpdateProfileProps
> = () => {
  // state
  const dispatch: Dispatch<any> = useDispatch();
  const currentUser = useSelector(selectCurrentUser);
  const currentAdmin = useSelector(selectAdminById);
  // navigate
  let navigate = useNavigate();
  const methods = useForm<FormAdmin>({
    resolver: yupResolver(AdminUpdateProfileSchema),
  });
  const { handleSubmit, control, reset, setValue, watch, getValues } = methods;

  const [password, setPassword] = React.useState("password");
  const [passwordConfirm, setPasswordConfirm] = React.useState("password");
  const [eyePassword, setPasswordEye] = React.useState(true);
  const [eyeConfirmPassword, setConfirmPasswordEye] = React.useState(true);

  const [showModalHeadshotImageUpload, setShowModalHeadshotImageUpload] =
    React.useState(false);

  const [headshotData, setHeadshotData] = React.useState(
    "https://rocket-staging.s3.us-west-1.amazonaws.com/20138f450cc809a82889b0c04cead9f9.png"
  );

  const userId = currentUser && currentUser.id;
  React.useEffect(() => {
    if (currentAdmin) {
      setValue("firstName", splitOnSpace(currentAdmin.name)[0]);
      setValue("lastName", splitOnSpace(currentAdmin.name)[1]);
      setValue("email", currentAdmin.username);
      setValue("username", currentAdmin.username);
      setValue("personal_phone", currentAdmin.personal_phone);
      setHeadshotData(currentAdmin.profile_image)
    }
  }, [currentAdmin]);
  React.useEffect(() => {
    if (currentUser) {
      dispatch(getAdminById(userId));
    }
  }, []);

  React.useEffect(() => {
    dispatch(getCurrentUserRole());
  }, []);

  const togglePassword = () => {
    if (password === "password") {
      setPassword("text");
      setPasswordEye(false);
    } else {
      setPassword("password");
      setPasswordEye(true);
    }
  };

  const toggleConfirmPassword = () => {
    if (passwordConfirm === "password") {
      setPasswordConfirm("text");
      setConfirmPasswordEye(false);
    } else {
      setPasswordConfirm("password");
      setConfirmPasswordEye(true);
    }
  };
  //contact phone watch
  const w_primary_contact_phone = useWatch({
    control,
    name: "personal_phone",
  });
  const headshotUpload = (headShotURL: string) => {
    setHeadshotData(headShotURL);
    toggleModalHeadShot();
  };
  const toggleModalHeadShot = React.useCallback(() => {
    setShowModalHeadshotImageUpload((v) => !v);
  }, []);
  // upload headshot

  React.useEffect(() => {
    if (w_primary_contact_phone && w_primary_contact_phone.length > 0) {
      let FPN = formatPhoneNumber(w_primary_contact_phone);
      setValue("personal_phone", FPN);
    }
  }, [w_primary_contact_phone]);
  const onSubmit = (data: FormAdmin) => {
    let username = getValues("username");
    if (username) {
      // username.match(adminById.username)
    }
    let AdminData: FormAdmin = {
      // username: username ? (data.email === adminById.username ? null : data.email) : data.email,
      username: data.email,
      profile_image: headshotData,
      password_hash: data.password_hash,
      name: data.firstName + " " + data.lastName,
      email: username
        ? data.email === currentAdmin.username
          ? null
          : data.email
        : data.email,
      personal_phone: phoneNumberRawFormat(data.personal_phone),
    };
    dispatch(updateLoginAdminUser(AdminData));
    navigate(`/admin/admin-dashboard`);
    window.location.reload();
  };

  return (
    <Container fluid>
      <Title
        className="admin-subtitle rl-admin-heading"
        icon={<PersonCircle />}
      >
        <span className="rl-admim-title rl-page-title"> Update My Profile</span>
      </Title>
      {/* <div className="rl-common-content rl-admin-form-bg"> */}
      <Form
        onSubmit={handleSubmit(onSubmit)}
        className="form col-12 col-sm-12 col-md-7 col-lg-7 custom-form-bg rl-common-content rl-admin-form-bg"
        autoComplete="off"
      >
        <Row>
          <Col md="auto" className="admin-avatar rl-user-profile me-4">
            <div
              className="rl-update-userimg my-2"
              onClick={toggleModalHeadShot}
            >
              <CustomButton icon={<PencilFill />} />
              <Avatar image={headshotData} name={""} />
            </div>
          </Col>
        </Row>
        <Row>
          <Col md={4} className="mb-3 form-group rl-asterisk-input">
            <FormInputText
              name="firstName"
              control={control}
              label="First Name"
            />
          </Col>
          <Col md={4} className="mb-3 form-group rl-asterisk-input">
            <FormInputText
              name="lastName"
              control={control}
              label="Last Name"
            />
          </Col>
          <Col md={4} className="mb-3 form-group rl-asterisk-input">
            <FormInputText
              name="personal_phone"
              control={control}
              label="Contact Number"
            />
          </Col>
        </Row>
        <Row>
          <Col md={4} className="mb-3 form-group rl-asterisk-input">
            <FormInputText
              name="email"
              control={control}
              label="Email Address"
            />
          </Col>
          <Col md={4} className="mb-3 form-group rl-asterisk-input">
            <FormInputText
              name="password_hash"
              control={control}
              label="Password"
              type={password}
              endAdornment={
                <span onClick={togglePassword} className="show-hide-icon">
                  {eyePassword ? <EyeSlash /> : <Eye />}
                </span>
              }
            />
          </Col>
          <Col md={4} className="mb-3 form-group rl-asterisk-input">
            <FormInputText
              name="password_hash_confirm"
              control={control}
              label="Confirm Password"
              type={passwordConfirm}
              endAdornment={
                <span
                  onClick={toggleConfirmPassword}
                  className="show-hide-icon"
                >
                  {eyeConfirmPassword ? <EyeSlash /> : <Eye />}
                </span>
              }
            />
          </Col>
        </Row>

        <Row>
          <Col className="mb-4 mt-4">
            <CustomButton type="submit" className="rl-btn-primary">
              Update
            </CustomButton>
            <CustomButton
              className="mx-3 rl-btn-secondary"
              onClick={() => navigate(`/admin/admin-dashboard`)}
            >
              Back
            </CustomButton>
          </Col>
        </Row>
      </Form>
      {/* </div > */}
      {/* image upload modal headshot */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showModalHeadshotImageUpload}
        close={toggleModalHeadShot}
        footer={false}
        header={true}
        headerTitle="Upload Logo"
        className="rl-nameupdate-modal rl-custom-modal"
        size="md"
      >
        {
          <Modal.Body className="reset-password">
            <Form className="form" autoComplete="off">
              <Form.Group className="mb-3">
                <ImageUpload
                  getImageURL={headshotUpload}
                  type="headshot"
                  modalClosed={toggleModalHeadShot}
                />
              </Form.Group>
            </Form>
          </Modal.Body>
        }
      </CustomModal>
    </Container>
  );
};

export default AdminUpdateProfile;
