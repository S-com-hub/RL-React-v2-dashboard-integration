import React, { Dispatch, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
// react-hook-form
import { useForm, FormProvider } from "react-hook-form";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../../redux/store";
import {
  addPropertyDetail,
  getOrderSummarySnapshot,
  removeFromOrder,
  setPlanDiscount,
  setPlanTime,
  setPlanTotal,
  updateMeta,
} from "../../../../redux/order/order.actions";
import UploadService from "../../../../api/upload.service";
// models
import { PackageModel } from "../../../../shared/model/Package";
import { CartItemModel } from "../../../model/CartItem";
import { AddOnModel } from "../../../../shared/model/AddOn";
// utils
import {
  arrayUnique,
  groupBy,
  reorderObjectsByCode,
  reorderObjectsByCodes,
} from "../../../../utils/GroupBy";
import { stopPropagate } from "../../../../utils/Propergation";
import { preferenceTypesOptions, videoAddons } from "../../../../constants/Consts";
// ui
import { Carousel, Col, Form, Modal, Row } from "react-bootstrap";
import { ArrowLeft, ExclamationTriangle } from "react-bootstrap-icons";
import CartTotal from "../../Cart/CartTotalWidget";
import CustomButton from "../../../../shared/components/Button/CustomButton";
import Title from "../../../../shared/components/Title/Title";
import AddonComp from "./AddonComp";
import { CustomModal } from "../../../../shared/components/Modal/CustomModal";
import Vimeo from "@u-wave/react-vimeo";
import { toast } from "react-toastify";
import { PackageCodes, PackageInventoryProducts, ProductCodes } from "../../../../shared/enums/product-code";
import { PropertyDetailModel } from "../../../model/PropertyDetail";
import ScrollToTop from "../../../../shared/components/ScrollToTop/ScrollToTop";
import InvPopUpComp from "./InvPopUpComp";
import { MissingInventoryList } from "../../../../redux/inst/missing-inventory";
import { commitMissingInventory } from "../../../../redux/inst/inst.actions";

interface PackageProps { }

const Package: React.FunctionComponent<PackageProps> = () => {

  const AddonSection = ({ title, addons }) => {
    return (
      <Row className="rl-services-block">
        <div className="col-12">
          <Row>
            <Col className="px-0 mb-0">
              <Title className="blueSubTitle">{title}</Title>
            </Col>
          </Row>
          <Row>
            {addons &&
              addons.map((addOn: AddOnModel, index: number) => (
                <Col
                  md={4}
                  key={index}
                  className="addons-check-only py-0 px-0 mb-0 rl-addons-check"
                >
                  {title === "MOST POPULAR ADD-ONS" && (
                    <Carousel className="rl-most-popular-addon-section" tabIndex={-1}>
                      {addOn.product_photos &&
                        addOn.product_photos.length > 0 &&
                        addOn.product_photos.map((image, index) => {
                          return (
                            <Carousel.Item key={index}>
                              <img
                                className="overlay-dark d-block w-100"
                                src={image.image_url}
                                alt={image.discription}
                              />
                            </Carousel.Item>
                          );
                        })}
                    </Carousel>
                  )}
                  <AddonComp
                    AddonData={addOn}
                    control={control}
                    name={addOn.code}
                    is_essential={addOn.is_essential}
                    playingTrack={playingTrack}
                  />
                  {cart.find((cartItem) => cartItem.name ===(addOn.name)) &&
                    addOn &&
                    addOn.sub_product &&
                    addOn.sub_product.length > 0 && (
                      <>
                        {title === "VIDEOGRAPHY" ? (
                          <Row
                            className="container rl-marketing-card-content rl-radio-videography"
                            key={index}
                          >
                            {addOn.sub_product &&
                              addOn.sub_product.length > 0 &&
                              addOn.sub_product.map((sub_product, index) => {
                                return (
                                  <Col
                                    className={`mb-4 common-class2 rl-radio-sub-products ${sub_product.code === ProductCodes.AGENT_MIC_OVER_PREMIUM ||
                                      sub_product.code === ProductCodes.AGENT_MIC_OVER_EXPRESS ||
                                      sub_product.code === ProductCodes.AGENT_MIC_OVER_SOCIAL ||
                                      sub_product.code === ProductCodes.SCENIC_VIEWS 
                                      ? "col-md-12"
                                      : "col-md-6"
                                      }`}
                                  >
                                    <AddonComp
                                      AddonData={sub_product}
                                      control={control}
                                      name={sub_product.code}
                                      is_essential={sub_product.is_essential}
                                      playingTrack={playingTrack}
                                      isCircular={true}
                                      isInfoVisible={false}
                                    />
                                  </Col>
                                );
                              })}
                          </Row>
                        ) : (
                          <Row
                            className="container rl-marketing-card-content rl-radio-videography"
                            key={index}
                          >
                            {addOn.sub_product &&
                              addOn.sub_product.length > 0 &&
                              addOn.sub_product.map((sub_product, index) => {
                                return (
                                  <Col
                                  className={`mb-4 common-class2 ${
                                  cart.find((cartItem) => cartItem.name === ProductCodes.DRONE_LOT_LINES || 
                                    cartItem.name === ProductCodes.DRONE_VIDEO_LOT_LINES
                                   ? "rl-addon-active col-md-12"
                                   : "rl-radio-sub-products col-md-6"
                                    )}`} >
                                    <AddonComp
                                      AddonData={sub_product}
                                      control={control}
                                      name={sub_product.code}
                                      is_essential={sub_product.is_essential}
                                      isCircular={true}
                                    />
                                  </Col>
                                );
                              })}
                          </Row>
                        )}
                      </>
                    )}
                </Col>
              ))}
          </Row>
        </div>
      </Row>
    )
  };
  const dispatch: Dispatch<any> = useDispatch();

  const selectedPlan: PackageModel = useSelector((state: RootState) => state.plan.selectedPlan);
  const addonsList: AddOnModel[] = useSelector((state: RootState) => state.product.productsList);
  const cart: CartItemModel[] = useSelector((state: RootState) => state.order.cart);
  const inst: any = useSelector((state: RootState) => state.inst);
  const applyDistanceCharge: number = useSelector((state: RootState) => state.order.applyDistanceCharge);
  const planT: number = useSelector((state: RootState) => state.order.planTotal);
  const signList = useSelector((state: RootState) => state.inst.signList);
  const lockboxList = useSelector((state: RootState) => state.inst.lockboxList);
  const missingInventory = useSelector((state: RootState) => state.inst.missingInventoryList);
  const propertyDetail = useSelector((state: RootState) => state.order.propertyDetail);

  const packageHasLockbox = selectedPlan.products.some(product =>
    product.code === PackageInventoryProducts.LOCKBOX
  )

  // navigate
  let navigate = useNavigate();
  let location =useLocation();
  const key=location?.state?.key;
  // vimeoRef
  const vimeoPlayerRef = React.useRef(null);

  // hook-forms
  const methods = useForm<any>({
    mode: "onSubmit",
  });

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    setError,
    clearErrors,
    watch,
    getValues,
    formState: { isValid, errors, isSubmitting },
  } = methods;

  // player states
  const [trackURL, setTrackURL] = React.useState<any>();
  const [playingTrack, setPlayingTrack] = React.useState();
  const [playingTrackName, setPlayingTrackName] = React.useState("");
  // products
  const [essentialProductList, setEssentialProductList] = React.useState<any[]>(
    []
  );
  const [additionalProductList, setAdditionalProductList] = React.useState<
    any[]
  >([]);
  const [featuredProductList, setFeaturedProductList] = React.useState<any[]>(
    []
  );
  const [productList, setProductList] = React.useState<any[]>([]);
  // proceed without sign or not
  const [checkSignCount, setCheckSignCount] = React.useState<boolean>(true);

  const [showModalErrors, setShowModalErrors] = React.useState(false);

  const [showModalVideo, setShowModalVideo] = React.useState(false);

  const toggleModalVideo = React.useCallback(() => {
    setShowModalVideo((v) => !v);
    const customEvent = new CustomEvent("trackPaused");
    window.dispatchEvent(customEvent);
  }, []);

  const [hasInstQty, setHasInstQty] = React.useState([]);
  const [popupArgs, setPopupArgs] = useState({
    title: 'Sign',
    name: 'new_install_sign_only',
    button: 'CONTINUE WITHOUT SIGN',
    showSaveBtn: false
  });
  //custom error toggle modal
  const toggleModalErrors = (errorMessage, caseName) => {
    setShowModalErrors((v) => !v);
  };

  React.useEffect(() => {
    setShowModalErrors(showModalErrors);
  }, [showModalErrors]);

  React.useEffect(() => {
    setTrackURL(trackURL);
  }, [trackURL]);

  // video select evt
  React.useEffect(() => {
    const handleTrackSelected = (event) => {
      const { video, addonName } = event.detail;
      setTrackURL(video.url);
      setPlayingTrack(video.id);
      setPlayingTrackName(addonName);
      setShowModalVideo(true);
    };
    // Add event listener to window
    window.addEventListener("trackSelected", handleTrackSelected);
    return () => {
      // Clean up the event listener when the component unmounts
      window.removeEventListener("trackSelected", handleTrackSelected);
    };
  }, []);

  // video paused evt
  React.useEffect(() => {
    const handleTrackPause = (event) => {
      setTrackURL(null);
      setPlayingTrack(null);
    };
    // Add event listener to window
    window.addEventListener("trackPaused", handleTrackPause);
    return () => {
      // Clean up the event listener when the component unmounts
      window.removeEventListener("trackPaused", handleTrackPause);
    };
  }, []);

  const handleFileDelete = () => {
    dispatch(
      updateMeta(ProductCodes.MLS_ENTRY, {
        mls: {
          ...cart?.find((item) => item.code === ProductCodes.MLS_ENTRY)?.meta
            ?.mls,
          mls_upload: null,
        },
      })
    );
  };

  const validateCommunityName = (cart, setError) => {
    const cartItem = cart?.find(
      (item) => item.code === ProductCodes.COMMUNITY_PHOTOS
    );
    if (cartItem) {
      if (
        Object.entries(cartItem.meta).length === 0 ||
        cartItem.meta?.name?.trim() === ""
      ) {
        toast.warning(`Please provide community name for ${cartItem.name} `, { autoClose: false });
        return false;
      }
    }
    return true;
  };
  const validateTwlight = (cart, setError) => {
    const cartItem = cart?.find(
      (item) => item.code === ProductCodes.TWILIGHT_PHOTOS
    );
    if (cartItem) {
      const cartItemPhotos = cart?.find(
        (item) => item.code === ProductCodes.UNLIMITED_PHOTOS || item.code === ProductCodes.LUXURY_PHOTOS || item.code === ProductCodes.EXTERIOR_ONLY
      )

      if (!cartItemPhotos) {
        toast.warning(`Please select a Photo option first!`, { autoClose: false });
        return false;
      }
    }
    return true;
  }
  const validateColisterEntries = (cart, setError) => {
    const cartItem = cart?.find((item) => item.code === ProductCodes.CO_LISTER);

    if (cartItem) {
      const coListerMeta = cartItem.meta?.co_lister;

      if (!coListerMeta || !coListerMeta?.mls_under_id?.trim()) {
        toast.warning(`Please provide co_lister username for ${cartItem.name}`, { autoClose: false });
        return false;
      }

      if (!coListerMeta || !coListerMeta?.mls_under_name?.trim()) {
        toast.warning(`Please provide co_lister password for ${cartItem.name}`, { autoClose: false });
        return false;
      }
    }

    return true;
  };

  const validatePublicRemaksEntries = (cart, setError) => {
    const cartItem = cart?.find((item) => item.code === ProductCodes.PUBLIC_REMARKS);

    if (cartItem) {
      const publicRemarksMeta = cartItem.meta?.public_remarks;

      if (!publicRemarksMeta || !publicRemarksMeta?.pr_description?.trim()) {
        toast.warning(`Please provide public remarks description  for ${cartItem.name}`);
        return false;
      }

    }

    return true;
  };
  const validateMLSEntries = (cart, setError) => {
    const cartItem = cart?.find((item) => item.code === ProductCodes.MLS_ENTRY);

    if (cartItem) {
      const mls_entry = cartItem.meta?.mls;

      const trimAndCheck = (value, message) => {
        // if (!value.trim()) {
        //   toast.warning(`Please provide ${message} for ${cartItem.name}`, { autoClose: false });
        //   return false;
        // }
        return true;
      };

      if (!mls_entry) {
        return false;
      }

      if (mls_entry.mls_entry_option === "myself") {
        return (
          trimAndCheck(mls_entry.mls_username, "mls username") &&
          trimAndCheck(mls_entry.mls_password, "mls password")
        );
      }

      if (mls_entry.mls_entry_option === "other") {
        return (
          trimAndCheck(
            mls_entry.mls_other_agent_username,
            "other agent username"
          ) &&
          trimAndCheck(
            mls_entry.mls_other_agent_password,
            "other agent password"
          )
        );
      }
    }

    return true;
  };

  const validateSubProduct = (cart, setError) => {
    let result = true;
    const cartItemsWithSubProducts = cart?.filter(
      (item) => item.sub_products && item.sub_products.length > 0
    );
    const excludedProducts = [
      ProductCodes.AGENT_MIC_OVER_PREMIUM,
      ProductCodes.AGENT_MIC_OVER_EXPRESS,
      ProductCodes.AGENT_MIC_OVER_SOCIAL,
      ProductCodes.SCENIC_VIEWS,
      ProductCodes.DRONE_LOT_LINES,
      ProductCodes.DRONE_VIDEO_LOT_LINES
    ];

    for (const cartItemWithSubProducts of cartItemsWithSubProducts) {
      const sub_product_codes = [];
      cartItemWithSubProducts.sub_products.map((item) => {
        sub_product_codes.push(item.code);
      });

      let foundMatch = false;

      sub_product_codes.forEach((sub_code) => {
        if (excludedProducts.includes(sub_code)) foundMatch = true;

        if (!foundMatch) {
          const cartItemWithMatchingSubPro = cart?.find((item) => item.code === sub_code);

          if (cartItemWithMatchingSubPro && !excludedProducts.includes(sub_code)) {
            foundMatch = true;
          }
        }
      });

      if (!foundMatch) {
        toast.warning(
          `Please choose an option for ${cartItemWithSubProducts.name} `, { autoClose: 5000, hideProgressBar: false }
        );
        result = false;
      }
    }

    return result;
  };

  const validateVirtualStagingRooms = (cart, setError) => {
    const virtual = cart?.find(
      (item) => item.code === ProductCodes.VIRTUAL_STAGING
    );
    if (virtual && Object.entries(virtual.meta).length) {
      if (virtual.meta?.rooms?.length > 0) {
        const emptyRoomIndexes = virtual.meta.rooms
          .filter((room) => room.room_name.trim() === "")
          .map((room) => room.roomIndex);

        emptyRoomIndexes.forEach((it) => {
          toast.warning(`Please provide room name for room ${it + 1} `, { autoClose: false });
        });
        if (emptyRoomIndexes.length > 0) {
          return false;
        }
      }
    }
    return true;
  };



  React.useEffect(() => {
    dispatch(getOrderSummarySnapshot());
  }, [planT, applyDistanceCharge]);

  React.useEffect(() => {
    if (selectedPlan && selectedPlan.products) {
      dispatch(setPlanTime(selectedPlan.time));
      dispatch(setPlanTotal(selectedPlan.initialPrice));
      dispatch(setPlanDiscount(selectedPlan.discount));
    }
  }, [])

  React.useEffect(() => {
    if (selectedPlan && selectedPlan.products) {
      dispatch(setPlanDiscount(selectedPlan.discount));
    }

    if (addonsList) {
      const productListIds = selectedPlan.products
        ? selectedPlan.products.map((product) => product.id)
        : [];

      const filteredAddons = addonsList.filter((addon) => addon.is_addon === 1);

      const additionalList = filteredAddons
        .filter((addon) => !productListIds.includes(addon.id))
        .map((obj) => ({
          ...obj,
          is_essential: false,
        }));

      const essentialList = filteredAddons
        .filter((addon) => productListIds.includes(addon.id))
        .map((obj) => ({
          ...obj,
          is_essential: true,
        }));

      setAdditionalProductList(additionalList);
      setEssentialProductList(essentialList);
    }
  }, [selectedPlan, addonsList]);

  // concat addons list
  React.useEffect(() => {
    if (essentialProductList && additionalProductList) {
      const concatProductList = arrayUnique(
        essentialProductList.concat(additionalProductList)
      );
      setProductList(concatProductList);
    }
  }, [essentialProductList, additionalProductList]);

  React.useEffect(() => {
    const isFeatured = productList.filter((addOn) => !!addOn.is_featured);
    setFeaturedProductList(isFeatured);
  }, [productList]);

  const groupedAddons = groupBy(productList, "type");
  const { Photography, Videography, Drone, Installation, Marketing, MLS } =
    groupedAddons;

  const getSignCounts = () => {
    const selected = signList.reduce((sum, row) => sum + parseInt(row.quantity), 0);
    const available = signList.reduce((sum, row) => sum + parseInt(row.in_stock), 0);
    const missing = missingInventory.list.some((item) => item.invType === 'sign') ? 1 : 0;
    return { selected, available, missing };
  }

  const getLockboxCounts = () => {
    const selected = lockboxList.reduce((sum, row) => sum + parseInt(row.quantity), 0);
    const available = lockboxList.reduce((sum, row) => sum + parseInt(row.in_stock), 0);
    const missing = missingInventory.list.some((item) => item.invType === 'lockbox') ? 1 : 0;
    return { selected, available, missing };
  }

  useEffect(() => {
    if (cart.length > 0) {
      const types = [
        "new_install_lockbox_only",
        "new_install_sign_only",
        "new_install_rider_only",
        "new_rental_rider"
      ];
      const cartItems = cart?.filter((item) => types.includes(item.code));
      if (cartItems.length > 0) {
        setHasInstQty([])
        for (let cartItem of cartItems) {
          if (cartItem.code === "new_install_lockbox_only") {
            const hasQuantityOfOne = inst?.lockboxList?.some(item => item.quantity > 0);
            const hasDescriptionOfOne = inst?.missingInventoryList?.list?.some(item => item.invType === "lockbox" && item.description !== "");
            if (hasQuantityOfOne || hasDescriptionOfOne) {
              setHasInstQty((prev) => [...prev, { type: cartItem.code, qty: 1 }]);
            } else {
              setHasInstQty((prev) => [...prev, { type: cartItem.code, qty: 0 }]);
            }
          }
          if (cartItem.code === "new_install_sign_only") {
            const hasQuantityOfOne = inst?.signList?.some(item => item.quantity > 0);
            const hasDescriptionOfOne = inst?.missingInventoryList?.list?.some(item => item.invType === "sign" && item.description !== "");
            if (hasQuantityOfOne || hasDescriptionOfOne) {
              setHasInstQty((prev) => [...prev, { type: cartItem.code, qty: 1 }]);
            } else {
              setHasInstQty((prev) => [...prev, { type: cartItem.code, qty: 0 }]);
            }
          }
          if (cartItem.code === "new_install_rider_only") {
            const hasQuantityOfOne = inst?.riderList?.some(item => item.quantity > 0);
            const hasDescriptionOfOne = inst?.missingInventoryList?.list?.some(item => item.invType === "rider" && item.description !== "");
            if (hasQuantityOfOne || hasDescriptionOfOne) {
              setHasInstQty((prev) => [...prev, { type: cartItem.code, qty: 1 }]);
            } else {
              setHasInstQty((prev) => [...prev, { type: cartItem.code, qty: 0 }]);
            }
          }
          if (cartItem.code === "new_rental_rider") {
            const hasQuantityOfOne = inst.rentalRiderList.some(item => item.quantity > 0);
            const hasDescriptionOfOne = inst.missingInventoryList.list.some(item => item.invType === "rider" && item.description !== "");
            if (hasQuantityOfOne || hasDescriptionOfOne) {
              setHasInstQty((prev) => [...prev, { type: cartItem.code, qty: 1 }]);
            } else {
              setHasInstQty((prev) => [...prev, { type: cartItem.code, qty: 0 }]);
            }
          }
        }
      }
    } else {
      setHasInstQty([])
      setPopupArgs((prevArgs) => ({
        ...prevArgs,
        name: 'new_install_sign_only',
        title: 'Sign',
        button: 'CONTINUE WITHOUT SIGN'
      }));
    }
  }, [cart, inst])



  const isInvErrorsEmpty = async () => {
    const errorMessages = [];

    const packageHasSignOrPost = selectedPlan.products.some(product =>
      product.code === PackageInventoryProducts.SIGN ||
      [ProductCodes.STANDARD_POST, ProductCodes.H_FRAME_LUX, ProductCodes.OVER_THE_WALL].includes(product.code as ProductCodes)
    )

    const postInCart = cart.some(item =>
      [ProductCodes.STANDARD_POST, ProductCodes.H_FRAME_LUX, ProductCodes.OVER_THE_WALL].includes(item.code as ProductCodes)
    );

    //this should check if no signs ordered, yet signs available
    const signCounts = getSignCounts();
    const lockboxCounts = getLockboxCounts();

    if (signCounts.selected === 0 && signCounts.available > 0 && signCounts.missing === 0 && (packageHasSignOrPost || postInCart)) {
      errorMessages.push('No signs selected');

      setPopupArgs((prevArgs) => ({
        ...prevArgs,
        title: 'Sign',
        name: 'new_install_sign_only',
        button: 'CONTINUE WITHOUT SIGN',
        showSaveBtn: signCounts.selected > 0,
      }))
    } else if (lockboxCounts.selected === 0 && lockboxCounts.available > 0 && lockboxCounts.missing === 0 && packageHasLockbox) {
      errorMessages.push('No lockbox selected');
      setPopupArgs((prevArgs) => ({
        ...prevArgs,
        name: 'new_install_lockbox_only',
        title: 'Lockbox',
        button: 'CONTINUE WITHOUT LOCKBOX',
        showSaveBtn: lockboxCounts.selected > 0,
      }));
    }

    const filteredErrorMessages = errorMessages.filter(
      (errorMessage) => errorMessage !== null
    );
    if (filteredErrorMessages.length > 0) {
      if (checkSignCount) {
        toggleModalErrors(filteredErrorMessages, "sign_post_mismatch");
        return false;
      }
    } else {
      return true;
    }
    return true;
  };


  const isNonInvErrorsEmpty = async () => {
    let result = true;
    result &&= validateSubProduct(cart, setError);
    result &&= validateVirtualStagingRooms(cart, setError);
    result &&= validateCommunityName(cart, setError);
    result &&= validateColisterEntries(cart, setError);
    result &&= validatePublicRemaksEntries(cart, setError);
    result &&= validateMLSEntries(cart, setError);
    result &&= validateTwlight(cart, setError);
    return result;
  };

  const isCartEmpty = async () => {
    if (cart && cart.length > 0) {
      return true;
    }
    toast.warning("Please select at least one service ", { autoClose: false });
    return false;
  };

  const togglePopupArgs = () => {
    //consider 'missing inv'
    if ((popupArgs.button !== 'CONTINUE WITHOUT LOCKBOX')) {
      if (signList?.every(item => item.quantity < 1)) {
        dispatch(commitMissingInventory(MissingInventoryList.addMissingInventory(missingInventory, 'sign', 'customer selected continue without sign')));
      }

      if (
        inst?.lockboxList?.some(item => item.in_stock > 0) &&
        inst?.lockboxList?.every(item => item.quantity < 1) &&
        packageHasLockbox
      ) {
        setPopupArgs((prevArgs) => ({
          ...prevArgs,
          name: 'new_install_lockbox_only',
          title: 'Lockbox',
          button: 'CONTINUE WITHOUT LOCKBOX'
        }));
      } else {
        navigate(`/pricing/${selectedPlan.code}/property-detail`);
        setCheckSignCount(false);
        clearErrors("standard_post");
        setShowModalErrors(false);

      }
    }
    if (popupArgs.button === 'CONTINUE WITHOUT LOCKBOX') {
      if (inst?.lockboxList?.every(item => item.quantity < 1)) {
        dispatch(commitMissingInventory(MissingInventoryList.addMissingInventory(missingInventory, 'lockbox', 'customer selected continue without lockbox')));
      }

      navigate(`/pricing/${selectedPlan.code}/property-detail`);
      setCheckSignCount(false);
      clearErrors("standard_post");
      setShowModalErrors(false);
    }

  };




  const onSubmit = async (data) => {
    try {
      let check = true;
      toast.dismiss();

      if (hasInstQty.length > 0) {
        check = hasInstQty.every(item => item.qty === 1);
      }
      if (check === false) {
        toast.warning("Please select items in red ", { autoClose: 3000 });
        return false;
      }

      const precheckedServices = cart?.filter((item) => item.price === 0 && item.type === "included");
      const parent_listing_id = propertyDetail?.parent_listing_id ? true : false;

      if (
        check &&
        (await isInvErrorsEmpty()) &&
        (await isNonInvErrorsEmpty()) &&
        (await isCartEmpty())
      ) {
        const disableRadio = cart.some(
          (item) => item.code === ProductCodes.TWILIGHT_PHOTOS
        )
        let property: PropertyDetailModel = {
          mls_entry_option: data.mls_entry_option,
          mls_username: data.mls_username,
          mls_password: data.mls_password,
          mls_type: data.mls_type,
          isCoLister: data.co_lister,
          mls_co_lister: data.mls_co_lister,
          mls_other_agent_password: data.mls_other_agent_password,
          mls_other_agent_username: data.mls_other_agent_username,
          mls_public_remarks: data.mls_public_remarks,
        }
        if (disableRadio) {
          property.access_access_time_choice_1 = "2pm-Dusk";
          property.access_access_time_choice_2 = "2pm-Dusk";
        }
        dispatch(
          addPropertyDetail(property)
        );
        if (parent_listing_id) {
          if (precheckedServices.length > 0) {
            precheckedServices.forEach((item) => {
              dispatch(removeFromOrder(item.code));
            })
          }
        }
        
        navigate(`/pricing/summary/${selectedPlan.code}/order-summary`);
       (  key=='yes')? navigate(`/pricing/${selectedPlan.code}/property-detail`,{state:{key:'yes'}}): navigate(`/pricing/${selectedPlan.code}/property-detail`);
      }

      event.preventDefault();
    } catch (error) {

      // Handle any errors that may occur during the process
      console.error(error);
    }
  };

  return (
    <div className="container rl-package-section">
      {/* <Title className="pageHeading rl-md-h">{selectedPlan.name}</Title> */}
      {selectedPlan.code === PackageCodes.ALA_CARTE && (
        <Title className="rl-md-title">Build a Package and Save</Title>
      )}
      <ScrollToTop />
      <FormProvider {...methods}>
        {/* <ErrorMessage errors={errors} name="community_name" /> */}
        <Form
          onSubmit={stopPropagate(handleSubmit(onSubmit))}
          className="form"
          autoComplete="off"
        >
          <AddonSection
            title="MOST POPULAR ADD-ONS"
            addons={featuredProductList}
          />
          {groupedAddons.Photography &&
            groupedAddons.Photography.length > 0 && (
              <AddonSection
                title="PHOTOGRAPHY"
                addons={reorderObjectsByCode(
                  groupedAddons.Photography,
                  ProductCodes.UNLIMITED_PHOTOS
                )}
              />
            )}

          {groupedAddons.Videography &&
            groupedAddons.Videography.length > 0 && (
              <AddonSection
                title="VIDEOGRAPHY"
                addons={reorderObjectsByCodes(
                  groupedAddons.Videography,
                  videoAddons
                )}
              />
            )}

          {groupedAddons.Drone && groupedAddons.Drone.length > 0 && (
            <AddonSection title="DRONE" addons={groupedAddons.Drone} />
          )}

          {groupedAddons.MLS && groupedAddons.MLS.length > 0 && (
            <AddonSection
              title="MLS"
              addons={reorderObjectsByCode(
                groupedAddons.MLS,
                ProductCodes.MLS_ENTRY
              )}
            />
          )}

          {groupedAddons.Marketing && groupedAddons.Marketing.length > 0 && (
            <AddonSection
              title="MARKETING MATERIAL"
              addons={reorderObjectsByCodes(groupedAddons.Marketing, [
                ProductCodes.BANNER,
                ProductCodes.FLYER,
                ProductCodes.SINGLE_PROPERTY_WEBSITE,
              ])}
            />
          )}

          {groupedAddons.Installation &&
            groupedAddons.Installation.length > 0 && (
              <Row className="rl-services-block">
                <div className="col-12">
                  <Row>
                    <Col className="px-0 my-0">
                      <Title className="blueSubTitle">INSTALLATION</Title>
                    </Col>
                  </Row>
                  <Row className="rl-installation-block">
                    {reorderObjectsByCodes(groupedAddons.Installation, [
                      ProductCodes.STANDARD_POST,
                      ProductCodes.H_FRAME_LUX,
                      ProductCodes.OVER_THE_WALL,
                      ProductCodes.INSTALL_SIGN_ONLY,
                      ProductCodes.INSTALL_RIDER_ONLY,
                      ProductCodes.INSTALL_LOCKBOX_ONLY,

                    ]).map((addOn: AddOnModel, index: number) => {
                      const hasInstQtsy = hasInstQty.find(code => addOn.code === code.type)?.qty ?? 1;

                      return (

                        <Col
                          md={4}
                          key={index}
                          className="addons-check-only py-0 px-0 mb-0 rl-addons-check "
                        >
                          <AddonComp
                            setValue={setValue}
                            AddonData={addOn}
                            control={control}
                            name={addOn.code}
                            is_essential={addOn.is_essential}
                            type="installation"
                            hasInstQty={hasInstQty.find(code => addOn.code === code.type)?.qty ?? 1}
                          />
                        </Col>
                      )
                    })}
                  </Row>
                </div>
              </Row>
            )}

          <Row className="roc-widget  mb-3 mt-5">
            <Col md={3} className="px-0">
              <CartTotal />
            </Col>
            <Col md={9} className="justify-content-md-end mt-md-auto">
              <div className="rl-btn-next">
                <div className="rl-text-center">
                  <CustomButton
                    type="submit"
                    className="rl-btn-primary col-md-2 btn btn-primary btn-md next-btn"
                  // disabled={Object.values(errors).length > 0}
                  >
                    Next
                  </CustomButton>
                {  !key &&   <CustomButton
                    className="back-btn pe-md-0"
                    icon={<ArrowLeft />}
                    onClick={() => navigate("/pricing")}
                  >
                    Go Back
                  </CustomButton>}
                </div>
              </div>
            </Col>
          </Row>
        </Form>
      </FormProvider>
      {/* On Next Errors */}

      <CustomModal
        showConfirmCallToAction={true}
        show={showModalErrors}
        close={toggleModalErrors}
        footer={false}
        header={true}
        headerTitle={`Add ${popupArgs.title}`}
        size="md"
        className="rl-custom-modal rl-warning-modal"
      >
        <Modal.Body className="reset-password">
          <form className="form">
            < InvPopUpComp
              title={popupArgs.title}
              control={control}
              name={popupArgs.name}
              showSave={popupArgs.showSaveBtn}
              toggleModalErrors={toggleModalErrors}
              packageKey={true}
              togglePopupArgs={togglePopupArgs}
              notShowSaveButton={popupArgs.button}
            />
          </form>
        </Modal.Body>
      </CustomModal>
      {/* video modal */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showModalVideo}
        close={toggleModalVideo}
        footer={false}
        header={true}
        headerTitle={playingTrackName}
        size="md"
        className="rl-custom-modal rl-warning-modal rl-modal-video-play"
      >
        <Modal.Body className="reset-password">
          <Form className="form">
            <Row className="rl-video-bg">
              <Col md={12} className="rl-video-full rl-video-package">
                <Vimeo
                  video={trackURL}
                  autoplay
                  // height={160}
                  width={478}
                  height={260}
                  controls={true}
                  showTitle={true}
                />
              </Col>
            </Row>
          </Form>
        </Modal.Body>
      </CustomModal>
    </div>
  );
};

export default Package;
