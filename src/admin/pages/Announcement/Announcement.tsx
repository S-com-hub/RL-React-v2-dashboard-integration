import React, { Dispatch } from "react";
import { useLocation, useNavigate } from "react-router-dom";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import {
  addAnnouncement,
  editAnnouncement,
  getAnnouncementById,
} from "../../../redux/announcement/announcement.actions";
import { toggleRequestStatus } from "../../../redux/status/status.actions";
import { selectCurrentUserRole } from "../../../redux/auth/auth.selectors";
// hook-forms
import { Controller, useForm, useWatch } from "react-hook-form";
import { AnnouncementSchema, FormAnnouncement } from "./AnnouncementsSchema";
import { yupResolver } from "@hookform/resolvers/yup";
// utils
import {
  shortDateToDayJSAnt,
} from "../../../utils/DateFormat";
// const
import { announcementViewType } from "../../../constants/Consts";
// models
import { AnnouncementModel } from "../../../shared/model/Announcement";
// ui
import CustomButton from "../../../shared/components/Button/CustomButton";
import { Alert, Grid } from "@mui/material";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { FormInputTextArea } from "../../../shared/components/FormComponents/FormInputTextArea";
import { FormInputSwitch } from "../../../shared/components/FormComponents/FormInputSwitch";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { ButtonGroup, Col, Form, Row } from "react-bootstrap";
import { FormInputDateAnt } from "../../../shared/components/FormComponents/FormInputDateAnt";
import TextEditor from "../../../shared/components/TextEditor/TextEditor";

interface AnnouncementProps { }

const Announcement: React.FunctionComponent<AnnouncementProps> = () => {
  // state
  const dispatch: Dispatch<any> = useDispatch();

  const selectedAnnouncement: AnnouncementModel = useSelector(
    (state: RootState) => state.announcement.selectedAnnouncement
  );
  const announcementAPIStatus: boolean = useSelector(
    (state: RootState) => state.status.successStatus
  );

  const adminRole = useSelector(selectCurrentUserRole);
  // navigate
  let navigate = useNavigate();
  const location = useLocation();

  // hook-forms
  const methods = useForm<FormAnnouncement>({
    resolver: yupResolver(AnnouncementSchema),
  });
  const { handleSubmit, control, reset, setValue, getValues } = methods;
  const [view, setView] = React.useState<string>("");

  const w_type = useWatch({
    control,
    name: "type",
  });

  React.useEffect(() => {
    if (w_type) {
      switch (w_type) {
        case "info":
          setView("Info");

          break;
        case "warning":
          setView("Warning");
          break;
        case "danger":
          setView("Danger");
          break;
        case "success":
          setView("Success");
          break;
        default:
          setView(" ");
      }
    } else {
    }
  }, [w_type]);

  const w_activates_ts = useWatch({
    control,
    name: "activates_ts",
  });
  const w_expires_ts = useWatch({
    control,
    name: "expires_ts",
  });

  // watching activates_ts and expires_ts
  React.useEffect(() => {
    let today = new Date().toISOString();

    const d1 = new Date(w_activates_ts);
    const d2 = new Date(today);
    const d3 = new Date(w_expires_ts);

    if (d2.getTime() < d1.getTime() || d2.getTime() >= d3.getTime()) {
      setActiveDisable(true);
    } else {
      setActiveDisable(false);
    }
  }, [w_activates_ts, w_expires_ts]);

  // useStates

  const [isEdit, setIsEdit] = React.useState<boolean>(false);
  // active is only editable if publish start date and publish end date are future
  const [activeDisable, setActiveDisable] = React.useState<boolean>(false);

  // check update create
  React.useEffect(() => {
    const pathIndex = location.pathname.split("/").pop();
    if (+pathIndex > 0) {
      setIsEdit(true);
      dispatch(getAnnouncementById(+pathIndex));
    } else {
      setIsEdit(false);
    }
    if (adminRole) {
      if (adminRole === "admin") {
        console.log(adminRole);
        navigate(`/denied`);
      }
    }
  }, []);

  // on successful create or update
  React.useEffect(() => {
    if (announcementAPIStatus) {
      navigate(`/admin/announcements`);
      dispatch(toggleRequestStatus());
    }
  }, [announcementAPIStatus]);

  // onEdit
  React.useEffect(() => {
    if (selectedAnnouncement && isEdit) {
      setValue("title", selectedAnnouncement.title);
      setValue("type", selectedAnnouncement.type);

      setValue(
        "activates_ts",
        shortDateToDayJSAnt(selectedAnnouncement.activates_ts)
      );
      setValue(
        "expires_ts",
        shortDateToDayJSAnt(selectedAnnouncement.expires_ts)
      );
      setValue("message", selectedAnnouncement.message);
      setValue("is_inactive", !selectedAnnouncement.is_inactive);
      setValue("for_customer", selectedAnnouncement.for_customer);
      setValue("all_emp", selectedAnnouncement.all_emp);
    }
    if (!isEdit) {
      reset();
    }
  }, [selectedAnnouncement, dispatch, isEdit]);

  // announcement submit
  const onSubmit = (data: FormAnnouncement) => {
    const {
      title,
      type,
      activates_ts,
      expires_ts,
      message,
      for_customer,
      all_emp,
      is_inactive,
    } = data;




    let announcementData: AnnouncementModel = {
      title: title ? title : '',
      type,
      activates_ts: activates_ts
        ? (activates_ts)
        : new Date().toISOString(),
      expires_ts: expires_ts ? (expires_ts) : new Date().toISOString(),
      message,
      is_inactive: is_inactive ? 0 : 1,
      for_customer: 1,
      all_emp: 0,
    };
    if (isEdit) {
      dispatch(editAnnouncement(announcementData, selectedAnnouncement.id));
    } else {
      dispatch(addAnnouncement(announcementData));
    }
  };

  return (
    <div className="rl-custom-form rl-admin-form-bg rl-announcement-form">
      <Form
        onSubmit={handleSubmit(onSubmit)}
        className="form"
        autoComplete="off"
      >
        <Row>
          <Col lg={7} md={7} sm={12} xs={12} className="custom-form-bg">
            <Row>
              <Col md="auto" className="flex_center">
                <h1 className="rl-page-title mb-4">
                  {isEdit ? "Update" : "Create"} Announcement
                </h1>
              </Col>
            </Row>

            <Row>
              <Col md={7} className="form-group rl-asterisk-input">
                <FormInputText
                  name="title"
                  control={control}
                  label="Announcement Title"
                  placeholder="Announcement Title"
                />
              </Col>
              {/* <Col
                md={5}
                className="form-group rl-dropdown-content rl-service-type rl-select-noinput  mb-4"
              >
                <FormInputDropdown
                  name="type"
                  control={control}
                  label="Select Announcement Type"
                  options={announcementViewType}
                  setValue={setValue}
                />
              </Col> */}
            </Row>
            {/* <Row className="mb-4"> */}
            {/* <Col
                md={4}
                className="mb-4 rl-calender form-group rl-asterisk-input rl-calender-content"
              >
                <FormInputDateAnt
                  name={"activates_ts"}
                  control={control}
                  placeholder={"YYYY-MM-DD"}
                  label="Desired Publish Start Date" />
              </Col>  */}
            {/* <Col
                md={4}
                className="mb-4 rl-calender form-group rl-asterisk-input rl-calender-content"
              >
                <FormInputDateAnt
                  name={"expires_ts"}
                  control={control}
                  placeholder={"YYYY-MM-DD"}
                  label="Desired Publish End Date" />
              </Col>  */}

            {/* <Col md={3} className="mb-1 rl-dollar-block">
                <FormInputCheckbox
                  name="for_customer"
                  control={control}
                  label="Customer"
                  // customOnChange={(e) => {handleToggleVisible(e.target.checked) }}
                />
              </Col>
              <Col md={3} className="mb-1 rl-dollar-block">
                <FormInputCheckbox
                  name="all_emp"
                  control={control}
                  label="All Employers"
                  // customOnChange={(e) => {handleToggleVisible(e.target.checked) }}
                />
              </Col> */}
            {/* </Row> */}

            <Row>
              <Col md={12} className="form-group rl-asterisk-input rl-announcement-input">
                <Controller
                  render={({ field }) => <TextEditor {...field} />}
                  name="message"
                  control={control}
                  defaultValue=""

                />
                {/* <FormInputTextArea
                  name="message"
                  maxLength={1000}
                  control={control}
                  label="Announcement Message"
                  maxRows={3}
                  placeholder="Add Addition Information About Announcement Here..."
                /> */}
              </Col>
            </Row>

            <Row>
              <Col md={12} className="mt-3">
                <Alert severity="warning">There can only be 1 active announcement at a time. Setting this announcement as active will clear out all other announcements.</Alert>
              </Col>
              <Col className="col-md-auto my-md-auto mb-3 order-2 order-md-1 rl-superadmin-toggle">
                <Grid
                  component="label"
                  container
                  alignItems="center"
                  spacing={1}
                >
                  <Grid item>Inactive</Grid>
                  <Grid item className="rl-toggle-checkbox">
                    <FormInputSwitch
                      name="is_inactive"
                      label=""
                      control={control}
                      disabled={false}
                    />
                  </Grid>
                  <Grid item>Active</Grid>
                </Grid>
              </Col>
            </Row>

            <Row className="text-start mt-2">
              <Col md={10}>
                <ButtonGroup>
                  <CustomButton
                    type="submit"
                    className="btn btn-primary me-2 rl-btn-primary"
                  >
                    {isEdit ? "Update" : "Create"}
                  </CustomButton>
                  <CustomButton
                    className="btn btn-cancel ms-2 rl-btn-secondary"
                    onClick={() => navigate(`/admin/announcements`)}
                  >
                    Back
                  </CustomButton>
                </ButtonGroup>
              </Col>
            </Row>
          </Col>
        </Row>
      </Form>
    </div>
  );
};

export default Announcement;
