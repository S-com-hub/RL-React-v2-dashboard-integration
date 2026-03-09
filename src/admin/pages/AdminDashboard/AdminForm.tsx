import React, { Dispatch } from "react";
import { useNavigate, useLocation } from "react-router-dom";
// hook-forms
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm, useWatch } from "react-hook-form";
import { AdminSchema, AdminSchemaUpdate, FormAdmin } from "./AdminDashboardSchema";
// redux
import { useDispatch, useSelector } from "react-redux";
import {
  getAdminById,
  registerAdmin,
  toggleAdminStatus,
  updateAdmin,
} from "../../../redux/admin/admin.actions";
import { selectCurrentUserRole } from "../../../redux/auth/auth.selectors";
import { RootState } from "../../../redux/store";
import { selectAdminById } from "../../../redux/admin/admin.selectors";
// utils
import { phoneNumberRawFormat } from "../../../utils/TextFormat";
import { splitOnSpace } from "../../../utils/Split";
import { formatPhoneNumber } from "../../../utils/Validations";
// ui
import CustomButton from "../../../shared/components/Button/CustomButton";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { FormInputCheckbox } from "../../../shared/components/FormComponents/FormInputCheckbox";
import { FormInputSwitch } from "../../../shared/components/FormComponents/FormInputSwitch";
import { Col, Row, Form } from "react-bootstrap";
import { Eye, EyeSlash } from "react-bootstrap-icons";
import { Grid } from "@mui/material";

interface AdminFormProps { }

const AdminForm: React.FunctionComponent<AdminFormProps> = () => {
  // store
  const dispatch: Dispatch<any> = useDispatch();

  const currentUserRole = useSelector(selectCurrentUserRole);
  const adminById = useSelector(selectAdminById);

  const adminAPIStatus: boolean = useSelector(
    (state: RootState) => state.admin.successStatus
  );
  // navigate
  let navigate = useNavigate();
  const location = useLocation();
  const [schema, setSchema] = React.useState<any>({});
  // react-hook-form


  const methods = useForm<FormAdmin>({
    resolver: yupResolver(schema),
  });
  const { handleSubmit, control, reset, setValue, watch, getValues } = methods;

  //contact phone watch
  const w_primary_contact_phone = useWatch({
    control,
    name: "personal_phone",
  });

  React.useEffect(() => {
    if (w_primary_contact_phone && w_primary_contact_phone.length > 0) {
      let FPN = formatPhoneNumber(w_primary_contact_phone);
      setValue("personal_phone", FPN);
    }
  }, [w_primary_contact_phone]);

  // useState
  const [eye, setEye] = React.useState(true);
  const [isEdit, setIsEdit] = React.useState<boolean>(false);
  const [password, setPassword] = React.useState("password");

  const togglePassword = () => {
    if (password === "password") {
      setPassword("text");
      setEye(false);
    } else {
      setPassword("password");
      setEye(true);
    }
  };

  React.useEffect(() => {
    if (adminAPIStatus) {
      navigate("/admin/admin-dashboard/");
      dispatch(toggleAdminStatus());
    }
  }, [adminAPIStatus]);

  // useEffects
  React.useEffect(() => {
    const pathIndex = location.pathname.split("/").pop();
    if (+pathIndex > 0) {
      setIsEdit(true);
      dispatch(getAdminById(+pathIndex));
      setSchema(AdminSchemaUpdate)
    } else {
      setIsEdit(false);
      setSchema(AdminSchema)
    }
  }, []);

  // restrict page
  React.useEffect(() => {
    if (currentUserRole == "admin") {
      navigate(`/denied`);
    }
  }, []);

  // edit view setValues
  React.useEffect(() => {
    if (adminById) {
      setValue("firstName", splitOnSpace(adminById.name)[0]);
      setValue("lastName", splitOnSpace(adminById.name)[1]);
      setValue("email", adminById.username);
      setValue("username", adminById.username);
      setValue("personal_phone", adminById.personal_phone);

      let status = adminById.is_disabled > 0 ? false : true;
      setValue("is_disabled", status);

      let role =
        adminById.admin_roles[0] &&
          adminById.admin_roles[0].role === "super_admin"
          ? true
          : false;

      setValue("userRole", role);
    }
    if (!isEdit) {
      reset();
    }
  }, [adminById, dispatch, isEdit]);

  // onSubmit
  const onSubmit = (data: FormAdmin) => {

    let username = getValues("username")
    if (username) {
      username.match(adminById.username)
    }
    let role = getValues("userRole");

    let userRoles = "admin";
    if (role) {
      userRoles = "super_admin";
    }

    let active = getValues("is_disabled");
    let activeStatus = active ? 0 : 1;

    let AdminData: FormAdmin = {
      username: username ? (data.email === adminById.username ? adminById.username : data.email) : data.email,
      password_hash: data.password_hash,
      name: data.firstName + " " + data.lastName,
      email: username ? (data.email === adminById.username ? adminById.username : data.email) : data.email,
      ext: "100",
      role: userRoles,
      personal_phone: phoneNumberRawFormat(data.personal_phone),
      is_disabled: activeStatus,
    };
    {
      isEdit
        ? dispatch(updateAdmin(AdminData, +location.pathname.split("/").pop()))
        : dispatch(registerAdmin(AdminData));
    }

  };

  return (
    <div className="rl-custom-form rl-admin-form-bg">
      <Form
        onSubmit={handleSubmit(onSubmit)}
        className="form col-12 col-sm-12 col-md-7 col-lg-7 custom-form-bg"
        autoComplete="off"
      >
        <h1 className="rl-page-title mb-5">
          {isEdit ? "Edit" : "Create"} Admin
        </h1>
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
                  {eye ? <EyeSlash /> : <Eye />}
                </span>
              }
            />
          </Col>
        </Row>

        {currentUserRole === "owner" && (
          <Row>
            <Col
              xs={12}
              md={12}
              className="my-md-auto order-2 order-md-1 rl-superadmin-checkbox"
            >
              <FormInputCheckbox
                name="userRole"
                control={control}
                label="Make Super Admin"
              />
            </Col>
          </Row>
        )}
        {currentUserRole === "super_admin" ||
          (currentUserRole === "owner" && (

            isEdit ? (<Row>
              <Col
                className="col-md-auto my-md-auto mb-3 order-2 order-md-1  rl-superadmin-toggle rl-custom-toggle"
              >
                <Grid
                  component="label"
                  container
                  alignItems="center"
                  spacing={1}
                >
                  <Grid item>Inactive</Grid>
                  <Grid item className="rl-toggle-checkbox">
                    <FormInputSwitch
                      name="is_disabled"
                      label=""
                      control={control}
                    />
                  </Grid>
                  <Grid item>Active</Grid>
                </Grid>
              </Col>
            </Row>) : null


          ))}
        <Row>
          <Col className="mb-4 mt-4">
            {isEdit ? (
              <CustomButton type="submit" className="rl-btn-primary">
                Update
              </CustomButton>
            ) : (
              <CustomButton type="submit" className="rl-btn-primary">
                Create
              </CustomButton>
            )}

            <CustomButton
              className="mx-3 rl-btn-secondary"
              onClick={() => navigate(`/admin/admin-dashboard`)}
            >
              Back
            </CustomButton>
          </Col>
        </Row>
      </Form>
    </div >
  );
};

export default AdminForm;
