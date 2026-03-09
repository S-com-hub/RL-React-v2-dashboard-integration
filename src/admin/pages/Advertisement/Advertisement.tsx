import React, { Dispatch } from "react";
import { useLocation, useNavigate } from "react-router-dom";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import {
  addAdvertisement,
  editAdvertisement,
  getAdvertisementById,
  resetAdvertisementState,
} from "../../../redux/advertisemnet/advertisement.actions";
import { selectCurrentUserRole } from "../../../redux/auth/auth.selectors";
// hook-forms
import { useForm, useWatch } from "react-hook-form";
import { AdvertisementSchema, FormAdvertisement } from "./AdvertisementsSchema";
import { yupResolver } from "@hookform/resolvers/yup";
// utils
import {
  removeTimeInDate,
  shortDateToDayJSAnt,
} from "../../../utils/DateFormat";
import { toast } from "react-toastify";
// models
import { AdvertisementModel } from "../../../shared/model/Advertisement";
// ui
import ImageUpload from "../../../shared/components/ImageUpload/ImageUpload";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import { Grid } from "@mui/material";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { FormInputTextArea } from "../../../shared/components/FormComponents/FormInputTextArea";
import { FormInputSwitch } from "../../../shared/components/FormComponents/FormInputSwitch";
import { ButtonGroup, Col, Form, Modal, Row, Image } from "react-bootstrap";
import { Upload, X } from "react-bootstrap-icons";
import { FormInputDateAnt } from "../../../shared/components/FormComponents/FormInputDateAnt";
import Spinner from "../../../shared/components/Spinner/Spinner";

interface AdvertisementProps { }

const Advertisement: React.FunctionComponent<AdvertisementProps> = () => {
  // state
  const dispatch: Dispatch<any> = useDispatch();

  const selectedAdvertisement: AdvertisementModel = useSelector(
    (state: RootState) => state.advertisement.selectedAdvertisement
  );

  const adminRole = useSelector(selectCurrentUserRole);
  // navigate
  let navigate = useNavigate();
  const location = useLocation();

  // date placement
  const DateRef = React.useRef(null);

  // hook-forms
  const methods = useForm<FormAdvertisement>({
    resolver: yupResolver(AdvertisementSchema),
  });
  const { handleSubmit, control, reset, setValue, getValues, unregister } =
    methods;

  const w_start_date = useWatch({
    control,
    name: "start_date",
  });
  const w_end_date = useWatch({
    control,
    name: "end_date",
  });

  React.useEffect(() => {
    if (w_start_date) {
    } else {
      if (w_start_date === null) {
        setValue("start_date", new Date().toString());
      }
    }
  }, [w_start_date]);
  // watching start_date and end_date
  React.useEffect(() => {
    let today = new Date().toISOString();

    const d1 = new Date(w_start_date);
    const d2 = new Date(today);
    const d3 = new Date(w_end_date);

    if (d2.getTime() < d1.getTime() || d2.getTime() >= d3.getTime()) {
      setActiveDisable(true);
    } else {
      setActiveDisable(false);
    }
  }, [w_start_date, w_end_date]);

  // useStates

  const [isEdit, setIsEdit] = React.useState<boolean>(false);
  // active is only editable if publish start date and publish end date are future
  const [activeDisable, setActiveDisable] = React.useState<boolean>(false);
  // page rendered and data loaded
  const [pageDataLoaded, setPageDataLoaded] = React.useState<boolean>(false);

  // logo upload and preview
  const [logoData, setLogoData] = React.useState(
    "https://rocket-staging.s3.us-west-1.amazonaws.com/8e9bfc95c207c4ab86b10d540242cd7d.png"
  );

  // imageUpload modal
  const [showUploadImageModal, setShowUploadImageModal] = React.useState(false);
  const toggleModalUploadImage = React.useCallback(() => {
    setShowUploadImageModal((v) => !v);
  }, []);

  // unmount
  React.useEffect(() => {
    return () => {
      reset();
      dispatch(resetAdvertisementState());
    };
  }, []);

  // check update create
  React.useEffect(() => {
    const pathIndex = location.pathname.split("/").pop();
    if (+pathIndex > 0) {
      setIsEdit(true);
      dispatch(getAdvertisementById(+pathIndex));
    } else {
      setIsEdit(false);
      setPageDataLoaded(true);
    }
    if (adminRole) {
      if (adminRole === "admin") {
        navigate(`/denied`);
      }
    }
  }, []);

  // onEdit
  React.useEffect(() => {
    if (selectedAdvertisement && isEdit) {
      setValue("title", selectedAdvertisement.title);
      setValue("badge", selectedAdvertisement.badge);
      setValue(
        "start_date",
        shortDateToDayJSAnt(selectedAdvertisement.start_date)
      );
      setValue("end_date", shortDateToDayJSAnt(selectedAdvertisement.end_date));
      setValue("description", selectedAdvertisement.description);
      setValue("discounted_price", selectedAdvertisement.discounted_price);
      setValue("price", selectedAdvertisement.price);
      setValue("status", selectedAdvertisement.status);
      setLogoData(selectedAdvertisement.image_url);
      setPageDataLoaded(true);
    }
  }, [selectedAdvertisement]);

  // logo
  const AdvertisementUpload = (logoURL: string) => {
    setLogoData(logoURL);
    toggleModalUploadImage();
  };
  // upload logo

  const discountPriceChangeHandler = () => {
    // handleSubmit(onSubmit)();
    unregister("discounted_price");
  };
  const onSubmit = async (data: FormAdvertisement) => {
    toast.dismiss();
    const {
      title,
      badge,
      start_date,
      end_date,
      description,
      discounted_price,
      price,
      status,
    } = data;

    let advertisementData: AdvertisementModel = {
      title,
      badge,
      start_date: start_date ? start_date : null,
      end_date: end_date ? end_date : null,
      description,
      discounted_price: +discounted_price,
      price: +price,
      image_url: logoData,
      status: +!!status,
    };

    try {
      if (isEdit) {
        await dispatch(
          editAdvertisement(advertisementData, selectedAdvertisement.id)
        );
        // Handle success
        toast.success(`Updating ${advertisementData.title} successful!`);
        navigate(`/admin/advertisements`);
      } else {
        await dispatch(addAdvertisement(advertisementData));
        // Handle success
        toast.success(` ${advertisementData.title} creation successful!`);
        navigate(`/admin/advertisements`);
      }
    } catch (error) {
      // Handle failure or unexpected errors
      toast.warning(error, { autoClose: false });
    }
  };

  return (
    <div className="rl-custom-form rl-admin-form-bg">
      <>
        {pageDataLoaded ? (
          <Form
            onSubmit={handleSubmit(onSubmit)}
            className="form"
            autoComplete="off"
          >
            <Row>
              <Col lg={8} md={8} sm={12} xs={12} className="custom-form-bg">
                <Row>
                  <Col md="auto" className="flex_center">
                    <h1 className="rl-page-title mb-4">
                      {isEdit ? "Update" : "Create"} Advertisement
                    </h1>
                  </Col>
                </Row>
                <Row className="rl-addphoto-advertisement flex_center">
                  {/* {isEdit ? ( */}
                  <Col md={3}>
                    <div className="rl-updatephoto-img rl-advertisement-photo">
                      <div className="dashboard-row mb-4">
                        <Image src={logoData} className="nav-brand-img" />
                      </div>
                      <div className="mt-4 mb-4 col-12">
                        <CustomButton
                          className="rl-btn-primary"
                          onClick={toggleModalUploadImage}
                          icon={<Upload />}
                        >
                          Upload Image
                        </CustomButton>
                      </div>
                    </div>
                  </Col>
                </Row>
                <Row>
                  <Col md={7} className="form-group rl-asterisk-input">
                    <FormInputText
                      name="title"
                      control={control}
                      label="Advertisement Title"
                    // placeholder="Advertisement Title"
                    />
                  </Col>
                  <Col md={5} className="form-group rl-asterisk-input">
                    <FormInputText
                      name="badge"
                      control={control}
                      label="Advertisement Badge"
                    />
                  </Col>
                </Row>
                <Row ref={DateRef}>
                  <Col
                    md="auto"
                    className="mb-4 rl-calender form-group rl-asterisk-input rl-calender-content"
                  >
                    <FormInputDateAnt
                      type="pickup"
                      name="start_date"
                      label="Desired Publish Start Date "
                      control={control}
                    />
                  </Col>
                  <Col
                   md="auto"
                    className="mb-4 rl-calender form-group rl-asterisk-input rl-calender-content"
                  >
                    <FormInputDateAnt
                      type="date"
                      name="end_date"
                      label="Desired Publish End Date "
                      control={control}
                    />
                  </Col>
                  <Col     md="auto" className="mb-1 rl-dollar-block form-group ">
                    <FormInputText
                      name="discounted_price"
                      control={control}
                      label="Discounted Price"
                      type="number"
                      endAdornment={<X />}
                      endAdornmentOnclick={discountPriceChangeHandler}
                    />
                  </Col>
                  <Col
                      md="auto"
                    className="mb-1 rl-dollar-block form-group rl-asterisk-input"
                  >
                    <FormInputText
                      name="price"
                      control={control}
                      label="Price"
                      type="number"
                    />
                  </Col>
                </Row>
                <Row>
                  <Col md={6} className="form-group rl-asterisk-input">
                    <FormInputTextArea
                      maxLength={250}
                      name="description"
                      control={control}
                      label="Advertisement Description"
                      maxRows={3}
                      placeholder="Add Addition Information About Advertisement Here..."
                    />
                  </Col>
                </Row>
                <Row>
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
                          name="status"
                          label=""
                          control={control}
                          disabled={activeDisable}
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
                        onClick={() => navigate(`/admin/advertisements`)}
                      >
                        Back
                      </CustomButton>
                    </ButtonGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Form>
        ) : (
          <Spinner />
        )}
      </>
      {/* Image Upload Modal */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showUploadImageModal}
        close={toggleModalUploadImage}
        footer={false}
        header={true}
        size="md"
        headerTitle="Upload Advertisement Image"
        className="rl-nameupdate-modal rl-custom-modal"
      >
        <Modal.Body className="reset-password reset-pwd-modal">
          <Form className="form" autoComplete="off">
            <Form.Group className="mb-3">
              <ImageUpload
                getImageURL={AdvertisementUpload}
                type="logo"
                modalClosed={toggleModalUploadImage}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
      </CustomModal>
    </div>
  );
};

export default Advertisement;
