import React, { Dispatch } from "react";
import { useLocation, useNavigate } from "react-router-dom";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import {
  addProduct,
  deleteFeatureImage,
  deleteFeatureVideo,
  editProduct,
  editServiceType,
  getProductById,
  resetProductState,
  uploadFeaturedImageArr,
} from "../../../redux/product/product.actions";
import { selectCurrentUserRole } from "../../../redux/auth/auth.selectors";
// hook-forms
import { Controller, FieldError, useForm, useWatch } from "react-hook-form";
import {
  FormService,
  ServiceSchema,
  ServiceUpdateSchema,
} from "./ServiceSchema";
import { yupResolver } from "@hookform/resolvers/yup";
// const and utils
import {
  productViewType,
  serviceChargeTypesOptions,
} from "../../../constants/Consts";
import {
  transformNameAndIdToOption,
  transformRangeAndIdToOption,
  transformTrackAndDiscriptionToOption,
} from "../../../utils/DropdownOptions";
import { addUnderscore } from "../../../utils/TextFormat";
// model
import { AddOnModel } from "../../../shared/model/AddOn";
import { FeaturedImageArrayModel } from "../../models/FeaturedImageItem";
import { MarketModel } from "../../../shared/model/Market";
import { SqftRangeModel } from "../../../shared/model/SqftRange";
// ui
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Vimeo from "@u-wave/react-vimeo";
import ImageUpload from "../../../shared/components/ImageUpload/ImageUpload";
import CardComponent from "../../../shared/components/Card/Card";
import CustomButton from "../../../shared/components/Button/CustomButton";
import ServiceVideo from "./ServiceVideo";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import Spinner from "../../../shared/components/Spinner/Spinner";
import TextEditor from "../../../shared/components/TextEditor/TextEditor";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { FormInputTextArea } from "../../../shared/components/FormComponents/FormInputTextArea";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { FormInputMultiCheckbox } from "../../../shared/components/FormComponents/FormInputMultiCheckbox";
import { FormInputAsyncSelect } from "../../../shared/components/FormComponents/FormInputAsyncSelect";
import { FormInputCheckbox } from "../../../shared/components/FormComponents/FormInputCheckbox";
import { FormInputRadio } from "../../../shared/components/FormComponents/FormInputRadio";
import { ButtonGroup, Col, Form, Modal, Row } from "react-bootstrap";
import {
  ChevronBarDown,
  Trash3,
  TrashFill,
  Upload,
} from "react-bootstrap-icons";

import { toast } from "react-toastify";
import ServiceVariantList from "./ServiceVariantList";
import { Avatar } from "@mui/material";
import { Variables_E } from "../../../shared/enums/rl-variables";

interface ServiceProps {}

const Service: React.FunctionComponent<ServiceProps> = () => {
  // navigate
  let navigate = useNavigate();
  const location = useLocation();

  const pathIndex = location.pathname.split("/").pop();
  // state
  const dispatch: Dispatch<any> = useDispatch();

  const adminRole = useSelector(selectCurrentUserRole);

  const selectedAddon: AddOnModel = useSelector(
    (state: RootState) => state.product.selectedProduct
  );

  const marketList: MarketModel[] = useSelector(
    (state: RootState) => state.market.marketList
  );

  const productTypes: AddOnModel[] = useSelector(
    (state: RootState) => state.product.productTypes
  );

  const sqftList: SqftRangeModel[] = useSelector(
    (state: RootState) => state.product.sqftList
  );
  // hook-forms
  const methods = useForm<FormService>({
    resolver: yupResolver(+pathIndex > 0 ? ServiceUpdateSchema : ServiceSchema),
  });
  const {
    handleSubmit,
    control,
    reset,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = methods;

  const w_video = useWatch({
    control,
    name: "video",
  });

  const watchAllFields = watch();

  // expand accordion if collapsed and validation err present
  React.useEffect(() => {
    if (
      errors.unit ||
      errors.price ||
      errors.time ||
      errors.market ||
      errors.squarefoot
    ) {
      setExpanded("panel");
    }
  }, [watchAllFields]);

  React.useEffect(() => {
    if (w_video) {
      let selectedTrack = selectedAddon.product_videos.find(
        (track) => track.id === +w_video[0]
      );

      setTrackURL(selectedTrack ? selectedTrack.url : null);
      setTrackId(+w_video[0]);
    } else {
      setTrackURL(null);
      setTrackId(null);
    }
  }, [w_video]);

  // useStates

  // page rendered and data loaded
  const [pageDataLoaded, setPageDataLoaded] = React.useState<boolean>(false);
  const [isEdit, setIsEdit] = React.useState<boolean>();
  // accordion
  const [expanded, setExpanded] = React.useState<string | boolean>("panel");
  // market
  const [marketOptions, setMarketOptions] = React.useState<any>([]);
  // product_type
  const [productTypesOptions, setProductTypesOptions] = React.useState<any>([]);
  // exURL
  const [externalURLSource, setExternalURLSource] = React.useState("");
  const [viewType, setViewType] = React.useState("");
  // square_foot
  const [sqftOptions, setSqftOptions] = React.useState<any>([]);
  // prod images
  const [featuredImageId, setFeaturedImageId] = React.useState([]);
  const [showUploadImageModal, setShowUploadImageModal] = React.useState(false);
  const toggleModalUploadImage = React.useCallback(() => {
    setShowUploadImageModal((v) => !v);
  }, []);
  // prod icon
  // const [showUploadIconModal, setShowUploadIconModal] = React.useState(false);
  // const toggleModalUploadIcon = React.useCallback(() => {
  //   setShowUploadIconModal((v) => !v);
  // }, []);

  const [showDeleteServiceImageModal, setShowDeleteServiceImageModal] =
    React.useState(false);
  const toggleModalDeleteServiceImage = React.useCallback(() => {
    setShowDeleteServiceImageModal((v) => !v);
  }, []);

  //  prod vid
  const [trackURL, setTrackURL] = React.useState<any>();
  const [trackId, setTrackId] = React.useState<number>();

  const [showUploadVideoModal, setShowUploadVideoModal] = React.useState(false);
  const toggleModalUploadVideo = React.useCallback(() => {
    setShowUploadVideoModal((v) => !v);
  }, []);

  const [showDeleteServiceVideoModal, setShowDeleteServiceVideoModal] =
    React.useState(false);
  const toggleModalDeleteServiceVideo = React.useCallback(() => {
    setShowDeleteServiceVideoModal((v) => !v);
  }, []);

  // const [iconData, setIconData] = React.useState<string>(
  //   Variables_E.UPLOAD_SERVICE_ICON
  // );

  // prod_variant

  // helper function to set initial user state
  const setInitialUserState = (getDataFn) => {
    if (+pathIndex > 0) {
      setIsEdit(true);
      getDataFn();
    } else {
      setIsEdit(false);
      setPageDataLoaded(true);
    }
  };

  //  clean up
  // React.useEffect(() => {
  //   return () => {
  //     reset();
  //     dispatch(resetProductState());
  //   };
  // }, []);

  // set user-type
  React.useEffect(() => {
    if (adminRole) {
      if (adminRole === "admin") {
        navigate(`/denied`);
      }
    }
    setInitialUserState(() => {
      dispatch(getProductById(+pathIndex));
    });
  }, [location.pathname]);
  // market dropdown
  React.useEffect(() => {
    if (marketList) {
      const marketOptionsDropDown = transformNameAndIdToOption(marketList);
      setMarketOptions(marketOptionsDropDown);
    }
  }, [marketList]);

  //  product types
  React.useEffect(() => {
    if (productTypes) {
      const productTypesOptionsDropDown =
        transformNameAndIdToOption(productTypes);
      setProductTypesOptions(productTypesOptionsDropDown);
    }
  }, [productTypes]);

  // sqft dropdown options
  React.useEffect(() => {
    if (sqftList) {
      const sqftOptionsDropDown = transformRangeAndIdToOption(sqftList);
      setSqftOptions(sqftOptionsDropDown);
    }
  }, [sqftList]);

  // accordion
  const handleChange =
    (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
      setExpanded(isExpanded ? panel : false);
    };

  // generate prod code automatically
  const handleNameChange = (event: any) => {
    if (!isEdit) {
      setValue("code", addUnderscore(event.target.value));
    }
  };
  // view_type change
  const viewTypeChangeHandler = async (event: any) => {
    let serviceData: AddOnModel = {
      view_type: event.target.value,
    };

    if (isEdit) {
      dispatch(editServiceType(serviceData, selectedAddon.id));
    }
    setViewType(event.target.value);
  };

  // prod vid
  const deleteServiceVideoHandler = async () => {
    await dispatch(deleteFeatureVideo([trackId]));
    setTrackId(null);
    setTrackURL(null);
    await toggleModalDeleteServiceVideo();

    await dispatch(getProductById(+pathIndex));
  };

  // featured image upload
  const FeaturedImageUpload = async (imgURL: string) => {
    const product_photos = [
      {
        image_url: imgURL,
      },
    ];

    let data: FeaturedImageArrayModel = {
      product_id: selectedAddon.id,
      product_photos,
    };

    await dispatch(uploadFeaturedImageArr(data));
    await dispatch(getProductById(selectedAddon.id));
    toggleModalUploadImage();
  };

  // featured image delete
  const deleteFeaturedImage = (imageId: number) => {
    setFeaturedImageId([imageId]);
    toggleModalDeleteServiceImage();
  };

  const deleteServiceImageHandler = () => {
    dispatch(deleteFeatureImage(featuredImageId));
    dispatch(getProductById(+pathIndex));

    toggleModalDeleteServiceImage();
  };

  // head_shot upload
  // const IconUpload = (IconURL: string) => {
  //   setIconData(IconURL);
  //   toggleModalUploadIcon();
  // };

  // meta
  const renderMeta = (viewType) => {
    switch (viewType) {
      case "image":
        return (
          <Row className="mb-3">
            <Form.Label>Product Photos</Form.Label>

            <>
              {selectedAddon.product_photos &&
                selectedAddon.product_photos.slice(0, 3).map((photo, index) => {
                  return (
                    <Col md={4} key={index} className="rl-uploaded-photo">
                      <CustomButton
                        className="rl-delete-addon-photo"
                        icon={<Trash3 />}
                        onClick={() => deleteFeaturedImage(photo.id)}
                      ></CustomButton>
                      <CardComponent image={photo.image_url} />
                    </Col>
                  );
                })}

              {selectedAddon.product_photos &&
                selectedAddon.product_photos.length < 3 && (
                  <Col md={4}>
                    <div className="mt-4 mb-4">
                      <CustomButton
                        className="btn btn-cancel ms-0 rl-btn-secondary"
                        onClick={toggleModalUploadImage}
                        icon={<Upload />}
                      >
                        Upload Image
                      </CustomButton>
                    </div>
                  </Col>
                )}
            </>
          </Row>
        );

      case "video":
        return (
          <Row className="mb-3">
            <Form.Label className="rl-product-video">Product Videos</Form.Label>
            {selectedAddon && selectedAddon.product_videos && (
              <Row className="media-row mb-3 mt-4 rl-bg-remove rl-admin-videos">
                <Col>
                  <FormInputMultiCheckbox
                    control={control}
                    name="video"
                    from="video"
                    setValue={setValue}
                    singleSelect={true}
                    options={transformTrackAndDiscriptionToOption(
                      selectedAddon.product_videos
                    )}
                  />
                </Col>
                {trackURL !== null && (
                  <Col md={8} className="rl-video-full rl-video-full-block">
                    <Vimeo
                      video={trackURL}
                      controls={true}
                      showTitle={true}
                    />
                  </Col>
                )}
              </Row>
            )}

            {selectedAddon.product_videos &&
              selectedAddon.product_videos.length < 4 && (
                <Col md={4}>
                  <div className="mt-4 mb-4">
                    <CustomButton
                      className="btn btn-cancel ms-0 rl-btn-secondary"
                      onClick={toggleModalUploadVideo}
                      icon={<Upload />}
                    >
                      Upload Videos
                    </CustomButton>
                  </div>
                </Col>
              )}
            {trackId ? (
              <Col md={4}>
                <div className="mt-4 mb-4">
                  <CustomButton
                    className="btn btn-cancel ms-0 rl-btn-secondary"
                    onClick={toggleModalDeleteServiceVideo}
                    icon={<TrashFill />}
                    disabled={trackId ? false : true}
                  >
                    Delete Track
                  </CustomButton>
                </div>
              </Col>
            ) : null}
          </Row>
        );
      case "exURL":
        return (
          <Row className="mb-3">
            <Form.Label className="rl-product-video">
              Product External URL
            </Form.Label>
            {externalURLSource && externalURLSource && (
              <Row className="media-row mb-3 mt-4 rl-bg-remove rl-admin-videos">
                <Col md={10} className="rl-video-full rl-video-full-block">
                  <iframe
                    width="853"
                    height="480"
                    src={externalURLSource}
                    allow="xr-spatial-tracking"
                  ></iframe>
                </Col>
              </Row>
            )}
          </Row>
        );

      default:
        return null;
    }
  };

  let meta = renderMeta(viewType);

  React.useEffect(() => {
    if (selectedAddon && isEdit) {
      setValue("name", selectedAddon.name);
      setValue("code", selectedAddon.code);
      setValue("nice_name", selectedAddon.nice_name);
      setValue("price", selectedAddon.price);
      setValue("description", selectedAddon.description);
      setValue("is_featured", !!selectedAddon.is_featured);
      setValue("distance_charge", !!selectedAddon.distance_charge);
      setValue("is_wordpress_visible", !!selectedAddon.is_wordpress_visible);
      setValue("only_on_card", !!selectedAddon.only_on_card);
      setValue("is_addon", !!selectedAddon.is_addon);
      setValue("button_action", selectedAddon.button_action);
      setExternalURLSource(selectedAddon.button_action);
      setValue("more_information", selectedAddon.more_information);
      setValue(
        "photographer_description",
        selectedAddon.photographer_description
      );
      if (selectedAddon.parent_product_id) {
        setValue("parent_product", {
          label: `${selectedAddon.parent_product.name}`,
          value: `${selectedAddon.parent_product.id}`,
        });
      }

      setValue("product_type", selectedAddon?.product_type?.id);
      setValue("view_type", selectedAddon.view_type);
      setViewType(selectedAddon.view_type);
      // setIconData(selectedAddon.icon);
      // setValue("ex_url", selectedAddon.ex_url);
      // setValue("icon", selectedAddon.icon);
      setPageDataLoaded(true);
    }
  }, [selectedAddon]);

  const handleExternalURLChange = (e: any) => {
    setExternalURLSource(e.target.value);
  };

  const onSubmit = async (data: FormService) => {
    toast.dismiss();
    const {
      name,
      ex_url,
      is_addon,
      nice_name,
      code,
      description,
      product_type,
      is_featured,
      photographer_description,
      view_type,
      button_action,
      parent_product,
      more_information,
      distance_charge,
      is_wordpress_visible,
      only_on_card,
      // unit,
      // squarefoot,
      // price,
      // time,
      // market,
    } = data;

    // remove add variant feature 

    // let flat_rate: number = 0;
    // let squarefoot_id: number = null;
    // let per_photo: number = 0;
    // switch (unit) {
    //   case "flatRate":
    //     flat_rate = 1;
    //     break;
    //   case "sqftRange":
    //     squarefoot_id = +squarefoot.square_foot_range;
    //     break;
    //   case "perPhoto":
    //     per_photo = 1;
    // }

    // let serviceVariantData = {
    //   squarefoot_id,
    //   market_id: +market,
    //   per_photo,
    //   service_time: +time,
    //   price: +price,
    //   flat_rate,
    // };

    let serviceData: AddOnModel = {
      name,
      code,
      addon_type_id: product_type,
      nice_name,
      price: "" + 0,
      description,
      distance_charge: distance_charge ? 1 : 0,
      is_wordpress_visible: is_wordpress_visible ? 1 : 0,
      only_on_card: only_on_card ? 1 : 0,
      is_featured: is_featured ? 1 : 0,
      is_addon: is_addon ? 1 : 0,
      view_type,
      show_price: "100",
      photographer_description,
      button_action,
      // ex_url,
      // icon:iconData,
      more_information,
      // productVariant: serviceVariantData,
      parent_product_id: parent_product ? +parent_product.value : null,
    };

    try {
      if (isEdit) {
        await dispatch(editProduct(serviceData, selectedAddon.id));
        // Handle success
        toast.success(`Updating ${serviceData.name} successful!`);
        navigate(-1);
      } else {
        const productId=await dispatch(addProduct(serviceData));
        // Handle success
        toast.success(` ${serviceData.name} creation successful!`);
        navigate(`/admin/manage-services/manage-service/${productId}`);
        // navigate(-1);
      }
    } catch (error) {
      // Handle failure or unexpected errors
      toast.warning(error, { autoClose: false });
    }
  };

  const onError = (formErrors) => {
    Object.entries(formErrors).forEach(([field, error]) => {
      const err = error as FieldError;
      console.error(`Field "${field}": ${err?.message}`);
    });
  };
  

  return (
    <div className="rl-custom-form rl-admin-form-bg rl-service-update">
      {pageDataLoaded ? (
        <>
          <Form
            onSubmit={handleSubmit(onSubmit,onError)}
            className="form"
            autoComplete="off"
          >
            <Row>
              <Col xd={12} md={8} className="custom-form-bg">
                <Row>
                  <Col md="auto" className="flex_center">
                    <h1 className="rl-page-title mb-5">
                      {+pathIndex > 0 ? "Update" : "Create"} Service
                    </h1>
                  </Col>
                </Row>

                <Row>
                  <Col className="form-group rl-asterisk-input mb-4">
                    <FormInputText
                      name="name"
                      control={control}
                      label="Service Name"
                      customOnChange={(event) => handleNameChange(event)}
                    />
                  </Col>
                  <Col className="form-group rl-asterisk-input mb-4">
                    <FormInputText
                      name="nice_name"
                      control={control}
                      label="Nice Name"
                    />
                  </Col>
                  <Col className="form-group rl-asterisk-input mb-4">
                    <FormInputText
                      name="code"
                      control={control}
                      label="Service Code"
                      disabled={isEdit}
                    />
                  </Col>
                </Row>

                <Row>
                  <Col className="form-group rl-dropdown-content rl-service-type  rl-asterisk-input rl-select-noinput  mb-4">
                    <FormInputDropdown
                      name="product_type"
                      label="Service Type"
                      control={control}
                      options={productTypesOptions}
                      setValue={setValue}
                      showEndAdornment={false}
                    />
                  </Col>
                  <Col className="form-group mb-4">
                    <FormInputText
                      name="button_action"
                      control={control}
                      label="Service URL"
                      type="url"
                      placeholder="https://my.matterport.com/show/?m=vfDSmff4g2b"
                      customOnChange={(e) => handleExternalURLChange(e)}
                    />
                  </Col>

                  {/* <Col className="form-group mb-4">
                    <Avatar
                      alt="Default addon icon"
                      src={iconData}
                      variant="square"
                    />
                    <CustomButton
                      className="reg-upload-btn rl-btn-secondary"
                      icon={<ChevronBarDown className="mx-0" />}
                      onClick={toggleModalUploadIcon}
                    >
                      <span>Upload Icon</span>
                    </CustomButton>
                  </Col> */}
                </Row>

                <Row>
                  <Col className="form-group mb-4">
                    <FormInputText
                      name="ex_url"
                      control={control}
                      label="Action URL"
                      type="url"
                      placeholder="https://rocketlisterwp.azurewebsites.net/portfolio"
                    />
                  </Col>

                  <Col className="form-group mb-0 rl-parent-service-dropdown rl-indicator-dropdown rl-dropdown-content rl-dropdown-option rl-custom-dropdown rl-dropdown-view  rl-dropdown-select  rl-dropdown-custom select-agent">
                    <FormInputAsyncSelect
                      label="Parent Service"
                      name="parent_product"
                      control={control}
                      type="product"
                    />
                  </Col>
                  <Col className="form-group mb-0 rl-dropdown-content rl-asterisk-input rl-service-type rl-select-noinput">
                    <FormInputDropdown
                      name="view_type"
                      control={control}
                      label="Select View-Type (Info Button)"
                      options={productViewType}
                      setValue={setValue}
                      showEndAdornment={false}
                      customOnChange={viewTypeChangeHandler}
                    />
                  </Col>
                </Row>
                <Row>
                  <Col className="mt-0">
                    <Row>
                      <Col
                        xs={4}
                        md="auto"
                        className="my-md-auto order-2 order-md-1 rl-superadmin-checkbox rl-service-checkbox mb-4"
                      >
                        <FormInputCheckbox
                          name="is_featured"
                          label="Most Popular Addon"
                          control={control}
                        />
                      </Col>

                      <Col
                        xs={4}
                        md="auto"
                        className="my-md-auto order-2 order-md-1 rl-superadmin-checkbox rl-service-checkbox mb-4"
                      >
                        <FormInputCheckbox
                          name="is_addon"
                          label="Addon"
                          control={control}
                        />
                      </Col>
                      <Col
                        xs={4}
                        md="auto"
                        className="my-md-auto order-2 order-md-1 rl-superadmin-checkbox rl-service-checkbox mb-4"
                      >
                        <FormInputCheckbox
                          name="distance_charge"
                          label="Distance Charge"
                          control={control}
                        />
                      </Col>
                      <Col
                        xs={4}
                        md="auto"
                        className="my-md-auto order-2 order-md-1 rl-superadmin-checkbox rl-service-checkbox mb-4"
                      >
                        <FormInputCheckbox
                          name="is_wordpress_visible"
                          label="Show on Wordpress"
                          control={control}
                        />
                      </Col>
                      <Col
                        xs={4}
                        md="auto"
                        className="my-md-auto order-2 order-md-1 rl-superadmin-checkbox rl-service-checkbox mb-4"
                      >
                        <FormInputCheckbox
                          name="only_on_card"
                          label="Show Only on Card"
                          control={control}
                        />
                      </Col>
                    </Row>
                  </Col>
                </Row>

                <Row className="mt-4">
                  <Col className="form-group mb-5 rl-asterisk-input mb-4">
                    <FormInputTextArea
                      name="description"
                      control={control}
                      label="Service Description"
                      maxRows={3}
                      placeholder="Add Addition Information About Service Here..."
                      maxLength={250}
                    />
                  </Col>
                  <Col className="form-group mb-5 mb-4">
                    <FormInputTextArea
                      name="photographer_description"
                      control={control}
                      label="Photographer Description"
                      maxRows={3}
                      placeholder="Add Photographer Description..."
                    />
                  </Col>
                </Row>

                <Row className="mb-3">
                  <Col className="rl-edit-content mb-4">
                    <Controller
                      render={({ field }) => <TextEditor {...field} />}
                      name="more_information"
                      control={control}
                      defaultValue=""
                    />
                  </Col>
                </Row>
                {isEdit && meta}

                {/* variants */}
                {/* {!isEdit && (
                  <Accordion
                    className="mb-5 rl-add-variant-accordin"
                    expanded={expanded === "panel"}
                    onChange={handleChange("panel")}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      aria-controls="panel1a-content"
                      id="panel1a-header"
                    >
                      <h1 className="rl-page-title">Add Variant</h1>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Row>
                        <Col className="form-group rl-asterisk-input">
                          <FormInputText
                            name="price"
                            control={control}
                            label="Service Price"
                            type="number"
                          />
                        </Col>
                        <Col className="form-group rl-asterisk-input">
                          <FormInputText
                            name="time"
                            control={control}
                            label="Service Time"
                            type="number"
                          />
                        </Col>
                        <Col className="form-group rl-dropdown-content rl-asterisk-input rl-select-noinput">
                          <FormInputDropdown
                            placeholder="Search Market"
                            name="market"
                            label="Search Markets"
                            control={control}
                            options={marketOptions}
                            setValue={setValue}
                          />
                        </Col>
                      </Row>
                      <Row>
                        <Col className="form-group rl-radiobutton-list col-12">
                          <FormInputRadio
                            name="unit"
                            control={control}
                            options={serviceChargeTypesOptions}
                          />
                        </Col>
                        {getValues("unit") === "sqftRange" && (
                          <Col className="form-group rl-dropdown-content rl-select-noinput col-4">
                            <FormInputDropdown
                              placeholder="Select Range"
                              name="square_foot_range"
                              label="Select Range"
                              control={control}
                              options={sqftOptions}
                              setValue={setValue}
                            />
                          </Col>
                        )}
                      </Row>
                    </AccordionDetails>
                  </Accordion>
                )} */}

                <Row className="text-start mt-3 mb-3">
                  <Col md={10}>
                    <ButtonGroup>
                      <CustomButton
                        type="submit"
                        className="btn btn-primary me-2 rl-btn-primary"
                      >
                        {+pathIndex > 0 ? "Update" : "Create"}
                      </CustomButton>
                      <CustomButton
                        className="btn btn-cancel ms-2 rl-btn-secondary"
                        onClick={() => navigate(-1)}
                      >
                        Cancel
                      </CustomButton>
                    </ButtonGroup>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Form>
          {isEdit && <ServiceVariantList product_id={+pathIndex} />}
        </>
      ) : (
        <Spinner />
      )}

      {/* upload Icon */}
      {/* <CustomModal
        showConfirmCallToAction={true}
        show={showUploadIconModal}
        close={toggleModalUploadIcon}
        footer={false}
        header={true}
        className="rl-nameupdate-modal rl-custom-modal"
        size="md"
        headerTitle="Upload Service Icon"
      >
        <Modal.Body className="reset-password reset-pwd-modal">
          <Upload className="modal-icon" />
          <Title className="modal-title">Upload Image</Title>
          <Form className="form" autoComplete="off">
            <Form.Group className="mb-3">
              <ImageUpload
                getImageURL={IconUpload}
                type="logo"
                modalClosed={toggleModalUploadIcon}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
      </CustomModal> */}

      {/* delete prod image */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showDeleteServiceImageModal}
        close={toggleModalDeleteServiceImage}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle="Confirm Delete"
        size="sm"
      >
        <Modal.Body className="reset-password rl-modal rl-template-modal">
          <form>
            <Row>
              <span>Are you sure you want to remove this image?</span>
            </Row>
            <Row className="mb-4 mt-4 rl-modal-btn">
              <ButtonGroup className="my-1">
                <CustomButton
                  onClick={deleteServiceImageHandler}
                  className="btn btn-primary mx-2"
                >
                  Delete
                </CustomButton>
                <CustomButton
                  className="rl-btn-secondary btn btn-cancel mx-2"
                  onClick={toggleModalDeleteServiceImage}
                >
                  Cancel
                </CustomButton>
              </ButtonGroup>
            </Row>
          </form>
        </Modal.Body>
      </CustomModal>

      {/* image upload modal */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showUploadImageModal}
        close={toggleModalUploadImage}
        footer={false}
        header={true}
        size="md"
        headerTitle="Upload Image"
        className="rl-nameupdate-modal rl-custom-modal"
      >
        <Modal.Body className="reset-password reset-pwd-modal">
          <Form className="form" autoComplete="off">
            <Form.Group className="mb-3">
              <ImageUpload
                type="featured_addon"
                getImageURL={FeaturedImageUpload}
                modalClosed={toggleModalUploadImage}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
      </CustomModal>

      {/*  video upload modal */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showUploadVideoModal}
        close={toggleModalUploadVideo}
        footer={false}
        header={true}
        size="md"
        headerTitle="Upload Video"
        className="rl-nameupdate-modal rl-custom-modal rl-upload-video-modal"
      >
        <Modal.Body className="reset-password reset-pwd-modal">
          <ServiceVideo
            product_id={+pathIndex}
            onClose={toggleModalUploadVideo}
          />
        </Modal.Body>
      </CustomModal>

      {/* delete prod video */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showDeleteServiceVideoModal}
        close={toggleModalDeleteServiceVideo}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle="Confirm Delete"
        size="sm"
      >
        <Modal.Body className="reset-password rl-modal rl-template-modal">
          <Form>
            <Row>
              <span>Are you sure you want to remove this video?</span>
            </Row>
            <Row className="mb-4 mt-4 rl-modal-btn">
              <ButtonGroup className="my-1">
                <CustomButton
                  onClick={deleteServiceVideoHandler}
                  className="btn btn-primary mx-2"
                >
                  Delete
                </CustomButton>
                <CustomButton
                  className="rl-btn-secondary btn btn-cancel mx-2"
                  onClick={toggleModalDeleteServiceVideo}
                >
                  Cancel
                </CustomButton>
              </ButtonGroup>
            </Row>
          </Form>
        </Modal.Body>
      </CustomModal>
    </div>
  );
};

export default Service;
