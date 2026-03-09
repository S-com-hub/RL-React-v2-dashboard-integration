import React, { Dispatch, useCallback, useEffect, useState } from "react";
import { ChargeType } from "../../../../constants/Consts"
// hook forms
import { useFormContext } from "react-hook-form";
// redux
import { useDispatch, useSelector } from "react-redux";
import {
  addToDistance,
  addToInvOrder,
  addToOrder,
  addUnselectPackage, clearUnselectPackage,
  decrementOrderQuantity,
  getInvOrder,
  incrementOrderQuantity,
  removeFormDistance,
  removeFromInvOrder,
  removeFromOrder,
  updateCartItemPrice,
  updateMeta,
  updatePlanTotal,
} from "../../../../redux/order/order.actions";
import { RootState } from "../../../../redux/store";
import {
  clearRentalRiderSelection,
  makeLockboxStateDefault,
  makeRiderStateDefault,
  makeSignStateDefault,
  removeInvItemOnly,
  removePost,
  singleInvItemOnly,
} from "../../../../redux/inst/inst.actions";
// utils
import {
  addLineBreaks,
  findContainedOption,
} from "../../../../utils/TextFormat";
import {
  postTypesOnlyToCheck,
  postTypesToCheck,
  counterAddons,
  hues,
  themes,
  optionsToCheck,
  invTypesToCheckChargeForOne,
  marketingAddons,
  itemNamesMM,
  mslEntryOptions,
  mslType,
  subVideoAddons,
} from "../../../../constants/Consts";
import { getMiddleObject } from "../../../../utils/GroupBy";
// modals
import { CartItemModel } from "../../../model/CartItem";
import { AddOnModel } from "../../../../shared/model/AddOn";
import { MetaModel } from "../../../model/Meta";
import { PackageModel } from "../../../../shared/model/Package";
// ui
import { Carousel, Col, Row } from "react-bootstrap";
import PopOver from "../../../../shared/components/MuiPop/MuiPop";
import { FormInputCheckbox } from "../../../../shared/components/FormComponents/FormInputCheckbox";
import { FormInputTextArea } from "../../../../shared/components/FormComponents/FormInputTextArea";
import { FormInputText } from "../../../../shared/components/FormComponents/FormInputText";
import { FormInputRadio } from "../../../../shared/components/FormComponents/FormInputRadio";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import { Dash, Plus } from "react-bootstrap-icons";
import Installation from "./Installation";
import VideoAddon from "./VideoAddon";
import CheckboxCarousel from "../../../../shared/components/Carousel/CarouselWithCheckbox";
import { updateSelectedPlan } from "../../../../redux/plan/plan.actions";
import { ProductCodes } from "../../../../shared/enums/product-code";
import { selectLinkSubAccounts, selectUser } from "../../../../redux/user/user.selectors";
import { PropertyDetailModel } from "../../../model/PropertyDetail";
import RentalRider from "./RentalRider";
import UploadComponent from "../../../../shared/components/Dropzone/UploadMulti";
import UploadService from "../../../../api/upload.service";
import Vimeo from "@u-wave/react-vimeo";

interface AddonCompProps {
  AddonData: AddOnModel;
  isCircular?: boolean;
  control?: any;
  name?: string;
  is_essential?: boolean;
  setValue?: any;
  type?: string;
  playingTrack?: any;
  isInfoVisible?: boolean;
  hasInstQty?: any;
}

const AddonComp: React.FunctionComponent<AddonCompProps> = ({
  AddonData,
  name,
  is_essential = false,
  type = "plan",
  playingTrack,
  isCircular = false,
  isInfoVisible = true,
  hasInstQty,

}) => {
  // default post color option
  const _meta: MetaModel = {};

  const ImageCarousel = ({ items }) => {
    return (
      <CheckboxCarousel items={items} code={AddonData.code} count={counter} />
    );
  };

  const dispatch: Dispatch<any> = useDispatch();

  const methods = useFormContext();
  const { control, setValue } = methods;

  const cart: CartItemModel[] = useSelector((state: RootState) => state.order.cart);
  const unselectPackage: CartItemModel[] = useSelector((state: RootState) => state.order.unselectedPackagePost);
  const invItemOrder: any[] = useSelector((state: RootState) => state.order.invItemOrder);
  const selectedPlan: PackageModel = useSelector((state: RootState) => state.plan.selectedPlan);
  const selectedUser = useSelector(selectUser);
  const linkedSubAccountList = useSelector(selectLinkSubAccounts);
  const propOnBehalf = useSelector((state: RootState) => state.order.propertyDetail.prop_on_behalf);
  const propOnBehalfAccount = linkedSubAccountList.find((account: { id: any; }) => account.id === propOnBehalf);

  // unlimited retail price
  const unlimitedRetailPrice =
    selectedPlan?.products?.find(
      (item) => item.code === ProductCodes.UNLIMITED_PHOTOS
    )?.price ||
    cart?.find(
      (item) => item.code === ProductCodes.UNLIMITED_PHOTOS
    )?.price || 0;

  const [counter, setCounter] = React.useState<number>(0);
  const [checked, setChecked] = React.useState<boolean>(false);
  const [mlsUserType, setMlsUserType] = React.useState<string>();
  const [disabled, setDiabled] = React.useState(false);
  const [styles, setStyles] = React.useState("");

  const postCode = ["new_standard_post", "new_h-frame/luxury", "new_over_the_wall"];
  const post = selectedPlan.products.find((item) => item.code === AddonData.code);

  const packageWithPost: boolean = useSelector((state: RootState) => state.order.packageWithPost);

  React.useEffect(() => {
    setChecked(checked);
  }, [checked]);

  if (propOnBehalf) {
    //adjust mlsEntryOptions
    //let propOnBehalfAccount = linkedSubAccountList.find((account: { id: any; }) => account.id === propOnBehalf);
    mslEntryOptions[0].label = propOnBehalfAccount.name;
  } else {
    mslEntryOptions[0].label = 'Myself';
  }

  const handleIncrement = (data: any) => {
    setCounter((prevCounter) => prevCounter + 1);
    dispatch(incrementOrderQuantity(data.id));
    const newRoom = {
      roomIndex: counter, // Assuming index is a valid index for the new room
      room_name: "", // Assuming this is the new room name
    };
    const cartItem = cart?.find((item) => item.code === ProductCodes.VIRTUAL_STAGING);
    if (
      cartItem &&
      Object.entries(cartItem.meta).length &&
      data.code === ProductCodes.VIRTUAL_STAGING
    ) {
      const existingRoomIndex = cartItem.meta.rooms.findIndex(
        (room) => room.roomIndex === newRoom.roomIndex
      );
      if (existingRoomIndex !== -1) {
        cartItem.meta.rooms[existingRoomIndex].room_name = newRoom.room_name;
      } else {
        cartItem.meta.rooms.push(newRoom);
      }
      dispatch(updateMeta(data.code, { rooms: cartItem.meta.rooms }));
    }
  };

  const handleDecrement = (data: any) => {
    if (counter > 1) {
      setCounter((prevCounter) => prevCounter - 1);
      dispatch(decrementOrderQuantity(data.id));
    }
    const cartItem = cart?.find((item) => item.code === ProductCodes.VIRTUAL_STAGING);
    if (
      cartItem &&
      Object.entries(cartItem.meta).length &&
      data.code === ProductCodes.VIRTUAL_STAGING
    ) {
      dispatch(
        updateMeta(data.code, {
          rooms: cartItem.meta.rooms.filter(
            (room) => room.roomIndex !== cartItem.meta.rooms.length - 1
          ),
        })
      );
    }
  };

  // track invTypesToCheckChargeForOne
  React.useEffect(() => {
    if (invTypesToCheckChargeForOne.includes(name as ProductCodes)) {
      const handleInvTypesToCheckChargeForOneAdd = (event) => {
        const { code } = event.detail;
        dispatch(addToInvOrder(code));
        // setInvItemOrder((prevOrder) => {
        //   return [...prevOrder, code];
        // });
      };
      // Add event listener to window
      window.addEventListener(
        "invTypesToCheckChargeForOneAdded",
        handleInvTypesToCheckChargeForOneAdd
      );
      return () => {
        // Clean up the event listener when the component unmounts
        window.removeEventListener(
          "invTypesToCheckChargeForOneAdded",
          handleInvTypesToCheckChargeForOneAdd
        );
      };
    }
  }, []);

  React.useEffect(() => {
    if (invTypesToCheckChargeForOne.includes(name as ProductCodes)) {
      const handleInvTypesToCheckChargeForOneRemove = (event) => {
        const { code } = event.detail;
        dispatch(removeFromInvOrder(code));
        // setInvItemOrder((prevOrder) => prevOrder.filter((item) => item !== code));
      };
      // Add event listener to window
      window.addEventListener(
        "invTypesToCheckChargeForOneRemoved",
        handleInvTypesToCheckChargeForOneRemove
      );
      return () => {
        // Clean up the event listener when the component unmounts
        window.removeEventListener(
          "invTypesToCheckChargeForOneRemoved",
          handleInvTypesToCheckChargeForOneRemove
        );
      };
    }
  }, []);

  React.useEffect(() => {
    itemNamesMM.forEach((itemName) => {
      const item = cart.find((cartItem) => cartItem.name.includes(itemName));
      if (item) {
        setValue(`${itemName}_no_option`, false);
      }
    });

    const addonItem =
      cart &&
      cart.length > 0 &&
      cart.find((item) => item.code === AddonData.code);

    if (addonItem) {
      setStyles("rl-addon-active");
      setCounter(addonItem.quantity);
      // setCounter(is_essential ? addonItem.quantity + 1 : addonItem.quantity);
      setChecked(true);
      setValue(addonItem.code, true);

      const community = cart?.find(
        (item) => item.code === ProductCodes.COMMUNITY_PHOTOS
      );
      if (community && Object.entries(community.meta).length) {
        if (community.meta?.name) {
          setValue(`community_photos.community_name`, community.meta?.name);
        }
      }
      const mls_entry = cart?.find(
        (item) => item.code === ProductCodes.MLS_ENTRY
      );

      if (mls_entry && Object.entries(mls_entry.meta).length) {
        setMlsUserType(mls_entry.meta?.mls?.mls_entry_option);
        setValue(`mls_entry_option`, mls_entry.meta?.mls?.mls_entry_option);
        setValue(`mls_type`, mls_entry.meta?.mls?.mls_type);
        if (mls_entry.meta?.mls?.mls_username) {
          setValue(`mls_username`, mls_entry.meta?.mls?.mls_username);
        }
        if (mls_entry.meta?.mls?.mls_password) {
          setValue(`mls_password`, mls_entry.meta?.mls?.mls_password);
        }

        if (mls_entry.meta?.mls?.mls_other_agent_username) {
          setValue(
            `mls_other_agent_username`,
            mls_entry.meta?.mls?.mls_other_agent_username
          );
        }
        if (mls_entry.meta?.mls?.mls_other_agent_password) {
          setValue(
            `mls_other_agent_password`,
            mls_entry.meta?.mls?.mls_other_agent_password
          );
        }
      }
      const co_lister = cart?.find(
        (item) => item.code === ProductCodes.CO_LISTER
      );
      if (co_lister && Object.entries(co_lister.meta).length) {
        if (co_lister.meta?.co_lister?.mls_under_id) {
          setValue(
            `mls_co_lister.co_lister_username`,
            co_lister.meta?.co_lister?.mls_under_id
          );
        }
        if (co_lister.meta?.co_lister?.mls_under_name) {
          setValue(
            `mls_co_lister.co_lister_password`,
            co_lister.meta?.co_lister?.mls_under_name
          );
        }
      }
      const public_remarks = cart?.find(
        (item) => item.code === ProductCodes.PUBLIC_REMARKS
      );
      if (public_remarks && Object.entries(public_remarks.meta).length) {
        if (public_remarks.meta?.public_remarks?.pr_description) {
          setValue(
            `mls_public_remarks.pr_description`,
            public_remarks.meta?.public_remarks?.pr_description
          );
        }
      }
    } else {
      setStyles("addon-inactive");
      setCounter(0);
    }
  }, [cart, checked, AddonData.id]);

  const communityNameHandler = (e: any) => {
    dispatch(
      updateMeta(AddonData.code, {
        name: e.target.value,
      })
    );
  };
  const colisterNameHandler = (e: any) => {
    const co_lister = cart?.find(
      (item) => item.code === ProductCodes.CO_LISTER
    );
    dispatch(
      updateMeta(AddonData.code, {
        co_lister: {
          ...co_lister.meta?.co_lister,
          mls_under_id: e.target.value,
        },
      })
    );
  };

  const colisterPasswordHandler = (e: any) => {
    const co_lister = cart?.find(
      (item) => item.code === ProductCodes.CO_LISTER
    );
    dispatch(
      updateMeta(AddonData.code, {
        co_lister: {
          ...co_lister.meta?.co_lister,
          mls_under_name: e.target.value,
        },
      })
    );
  };
  const publicRemarksNameHandler = (e: any) => {
    const public_remarks = cart?.find(
      (item) => item.code === ProductCodes.PUBLIC_REMARKS
    );
    dispatch(
      updateMeta(AddonData.code, {
        public_remarks: {
          ...public_remarks.meta?.public_remarks,
          pr_description: e.target.value,
        },
      })
    );
  };
  const mlsNameHandler = (e: any, type: string) => {
    const mls = cart?.find((item) => item.code === ProductCodes.MLS_ENTRY);

    if (mls) {
      const propertyName =
        type === "myself" ? "mls_username" : "mls_other_agent_username";

      dispatch(
        updateMeta(AddonData.code, {
          mls: {
            ...(mls.meta?.mls || {}),
            [propertyName]: e.target.value,
          },
        })
      );
    }
  };

  const mlsPasswordHandler = (e: any, type: string) => {
    const mls = cart?.find((item) => item.code === ProductCodes.MLS_ENTRY);

    if (mls) {
      const propertyName =
        type === "myself" ? "mls_password" : "mls_other_agent_password";

      dispatch(
        updateMeta(AddonData.code, {
          mls: {
            ...(mls.meta?.mls || {}),
            [propertyName]: e.target.value,
          },
        })
      );
    }
  };

  const handleMLSEntry = (e: any) => {
    setMlsUserType(e.target.value);

    switch (e.target.value) {
      case "myself":
        dispatch(
          updateMeta(AddonData.code, {
            mls: {
              ...cart?.find((item) => item.code === ProductCodes.MLS_ENTRY)
                ?.meta?.mls,
              mls_entry_option: "myself",
              mls_username: selectedUser.mls_login,
              mls_password: selectedUser.mls_password,
            },
          })
        );
        break;
      case "other":
        dispatch(
          updateMeta(AddonData.code, {
            mls: {
              ...cart?.find((item) => item.code === ProductCodes.MLS_ENTRY)
                ?.meta?.mls,
              mls_entry_option: "other",
              mls_other_agent_username:
                cart?.find((item) => item.code === ProductCodes.MLS_ENTRY)?.meta
                  ?.mls?.mls_other_agent_username || "",
              mls_other_agent_password:
                cart?.find((item) => item.code === ProductCodes.MLS_ENTRY)?.meta
                  ?.mls?.mls_other_agent_password || "",
            },
          })
        );
        break;
      default:
    }
  };

  const handleMLSType = (e: any) => {
    dispatch(
      updateMeta(AddonData.code, {
        mls: {
          ...cart?.find((item) => item.code === ProductCodes.MLS_ENTRY)?.meta
            ?.mls,
          mls_type: e.target.value,
        },
      })
    );
  };

  const removeFromOrderAndSetValue = async (code) => {
    await dispatch(removeFromOrder(code));
    setValue(code, false);
  };

  const processAddon = (addonsArray, cart, dispatch) => {
    // *RAI* Hidden Dependency #3 [HD3]: For proper functioning of radio buttons, the product codes must
    // that are part of the radio button group must share the 3rd fragment of the product code where
    // fragmments are separated with underscores.
    const commonName = AddonData.code.split("_")[2];

    const cartItem = cart.find(
      (item) =>
        item.code.includes(commonName) &&
        addonsArray.includes(item.code as ProductCodes)
    );

    if (cartItem) {
      removeFromOrderAndSetValue(cartItem.code);
    }
  };

  const onAddonClick = useCallback(async (code: string, checked: boolean) => {
    if (!checked) {
      switch (code) {
        case 'new_install_lockbox_only':
          dispatch(makeLockboxStateDefault());
          break;
        case 'new_install_sign_only':
          dispatch(makeSignStateDefault());
          break;
        case 'new_install_rider_only':
          dispatch(makeRiderStateDefault())
          break;
        case 'new_standard_post':
          dispatch(makeLockboxStateDefault());
          dispatch(makeSignStateDefault());
          dispatch(makeRiderStateDefault())
          break;
        case 'new_h-frame/luxury':
          dispatch(makeLockboxStateDefault());
          dispatch(makeSignStateDefault());
          dispatch(makeRiderStateDefault())
          break;
        case 'new_over_the_wall':
          dispatch(makeLockboxStateDefault());
          dispatch(makeSignStateDefault());
          dispatch(makeRiderStateDefault())
          break;
        default:
          1
      }
    }
  }, [dispatch]);

  const postCheck = (action: 'add'|'remove') => {
    let packagePost = selectedPlan.products.find(item => postCode.includes(item.code));
    let isInCart = packagePost ? cart.some(item => item.code === packagePost.code) : false;
    let otherPostCodes = packagePost ? postCode.filter(item => item !== packagePost.code && item !== AddonData.code) : [];
    let otherPostInCart = otherPostCodes.some(code => cart.some(cartItem => cartItem.code === code));

    if (action === 'add' && packagePost?.code !== AddonData.code) {
      if (isInCart) {
        return;
      } else {
        if (packagePost) {
          dispatch(addUnselectPackage(packagePost));
        }
      }
    } else if (action === 'remove' && packagePost !== AddonData.code) {
      if (!otherPostInCart) {
        dispatch(clearUnselectPackage())
      }
    }
  }
  const addOnClickedHandler = async (AddonData: any, checked: boolean) => {
    await onAddonClick(AddonData.code, checked);
    // Create a custom event to track paused videos
    const customEvent = new CustomEvent("trackPaused", {
      detail: { video: null },
    });
    window.dispatchEvent(customEvent);
    // watch for invTypesToCheckChargeForOne

    const isAnyInvTypeInCart = invTypesToCheckChargeForOne.some((code) =>
      cart.some((item) => item.code === code)
    );

    let price = AddonData.price;
    let initialPrice = AddonData.initialPrice;

    if (
      cart.some(
        (item) =>
          item.code === ProductCodes.EXPRESS_MATTERPORT_3D_FLOOR_PLAN ||
          item.code === ProductCodes.PREMIUM_MATTERPORT_3D_FLOOR_PLAN
      ) &&
      AddonData.code === ProductCodes.FLOOR_PLAN_2D
    ) {
      price = AddonData.price * 0.5;
      initialPrice = AddonData.initialPrice * 0.5;
    } else if (
      isAnyInvTypeInCart &&
      invTypesToCheckChargeForOne.includes(AddonData.code)
    ) {
      // Check how many items in the cart meet this condition
      const itemCount = cart.filter((item) =>
        invTypesToCheckChargeForOne.includes(item.code as ProductCodes)
      ).length;
      // If there is only one item that meets the condition, set the price to 25
      if (itemCount < 1) {
        price = AddonData.price;
        initialPrice = AddonData.initialPrice;
      } else {
        price = 0;
        initialPrice = 0;
      }
    }

    const data: CartItemModel = {
      name: AddonData.name,
      id: AddonData.id,
      parent_product_id: AddonData.parent_product_id
        ? AddonData.parent_product_id
        : null,
      price: price,
      // AddonData.code === ProductCodes.LUXURY_PHOTOS &&
      // (!!selectedPlan?.products.find(
      //   (item) => item.code === ProductCodes.UNLIMITED_PHOTOS
      // ) || cart?.find(
      //   (item) => item.code === ProductCodes.UNLIMITED_PHOTOS))
      //   ? price - unlimitedRetailPrice
      //   : price,
      initialPrice: initialPrice,
      // AddonData.code === ProductCodes.LUXURY_PHOTOS &&
      // !!selectedPlan?.products.find(
      //   (item) => item.code === ProductCodes.UNLIMITED_PHOTOS
      // )
      //   ? initialPrice - unlimitedRetailPrice
      //   : initialPrice,
      discount: is_essential ? 0 : AddonData.discount,
      quantity: checked ? counter + 1 : 0,
      incremental: AddonData.is_count,
      code: AddonData.code,
      time: AddonData.time ? AddonData.time : 0,
      type: is_essential ? "included" : AddonData.type,
      distance_charge: AddonData.distance_charge || null,
      meta: _meta,
      product_variant_id: AddonData.product_variant_id,
      sub_products: AddonData.sub_product ? AddonData.sub_product : null,
    };

    const handleAddToOrder = async () => {
      // if (unselectPackage.length > 0) {
      //   if (postCode.includes(data.code)) {
      //     const prevUnselected = unselectPackage.find(item => item.code === data.code);
      //     if (prevUnselected) {
      //       const newPackage = cart.find(item => item.initialPrice + prevUnselected.initialPrice === item.price);

      //       if (newPackage) {
      //         dispatch(updateCartItemPrice(newPackage.code, newPackage.price));
      //       }
      //     } else if (!cart.find(item => item.initialPrice === item.price - unselectPackage[0].initialPrice) && !cart.find(item => item.code === unselectPackage[0].code)) {
      //       data.initialPrice = data.initialPrice - unselectPackage[0].initialPrice;
      //     }
      //   }
      // }

      if (packageWithPost && postTypesOnlyToCheck.includes(AddonData.code as ProductCodes)) {
        data.type = 'included';
      }
      if (AddonData.code === ProductCodes.PRINTED_MARKETING_FLYERS) {
        data.quantity = 50;
      }
      const packageProduct = selectedPlan.products.find((item) => item.code === AddonData.code);
      if (selectedPlan && packageProduct) {
        data.type = 'included';
        data.price = packageProduct.price;
      }
      setCounter(counter + 1);
      setDiabled(true);
      dispatch(addToOrder(data));

      if (AddonData.code === ProductCodes.MARKETING_MATERIALS) {
        dispatch(
          updateMeta(AddonData.code, {
            additionalCost: 0,
            print_and_delivery: "no_printing_needed",
          })
        );
      }
      if (AddonData.code === ProductCodes.VIRTUAL_STAGING) {
        dispatch(
          updateMeta(AddonData.code, {
            rooms: [{ room_name: "", roomIndex: 0 }],
            theme: getMiddleObject(themes).value,
          })
        );
      }

      if (AddonData.code === ProductCodes.COMMUNITY_PHOTOS) {
        dispatch(
          updateMeta(AddonData.code, {
            name: "",
          })
        );
      }
      if (AddonData.code === ProductCodes.MLS_ENTRY) {
        dispatch(
          updateMeta(AddonData.code, {
            mls: {
              mls_entry_option: "myself",
              mls_username: propOnBehalf ? propOnBehalfAccount.mls_login : selectedUser.mls_login,
              mls_password: propOnBehalf ? propOnBehalfAccount.mls_password : selectedUser.mls_password,
              mls_type: "full",
              mls_upload: null,
            },
          })
        );
      }
      if (AddonData.code === ProductCodes.CO_LISTER) {
        dispatch(
          updateMeta(AddonData.code, {
            co_lister: {
              mls_under_id: "",
              mls_under_name: "",
            },
          })
        );
      }
      if (AddonData.code === ProductCodes.PUBLIC_REMARKS) {
        dispatch(
          updateMeta(AddonData.code, {
            public_remarks: {
              pr_description: "",

            },
          })
        );
      }
      if (AddonData.code === ProductCodes.VIRTUAL_TWILIGHT) {
        dispatch(
          updateMeta(AddonData.code, {
            hue: getMiddleObject(hues).value,
          })
        );
      }

      if (postTypesOnlyToCheck.includes(AddonData.code)) {
        dispatch(singleInvItemOnly());
        // Remove post addons
        postTypesToCheck.forEach((postType) => {
          const cartItem = cart?.find((item) => item.code === postType);
          if (cartItem) {
            dispatch(removeFromOrder(cartItem.code));
            setValue(cartItem.code, false);
          }
        });
      }
      if (invTypesToCheckChargeForOne.includes(AddonData.code)) {
        const customEvent = new CustomEvent(
          "invTypesToCheckChargeForOneAdded",
          {
            detail: { code: AddonData.code },
          }
        );
        window.dispatchEvent(customEvent);
        dispatch(getInvOrder());
      }

      if (postTypesToCheck.includes(AddonData.code)) {
        postTypesOnlyToCheck.forEach((postType) => {
          const cartItem = cart?.find((item) => item.code === postType);
          if (cartItem) {
            setValue(cartItem.code, false);
            dispatch(removeFromOrder(cartItem.code));
            dispatch(
              removeInvItemOnly(findContainedOption(cartItem.code, optionsToCheck))
            );
            dispatch(removeFromInvOrder(cartItem.code));
          }
        });
      }

      if (marketingAddons.includes(AddonData.code)) {
        processAddon(marketingAddons, cart, dispatch);
      }

      if (subVideoAddons.includes(AddonData.code)) {
        processAddon(subVideoAddons, cart, dispatch);
      }

      if (AddonData.code === ProductCodes.UNLIMITED_PHOTOS) {
        let packagePhotoItem = selectedPlan.products.find((item) => item.code === AddonData.code);
        let luxuryItem = cart?.find((item) => item.code === ProductCodes.LUXURY_PHOTOS);
        let priceDiff = luxuryItem?.price - (packagePhotoItem?.price || AddonData.price);

        if (selectedPlan && packagePhotoItem) {
          if (luxuryItem) dispatch(updatePlanTotal(packagePhotoItem.price));
          dispatch(updateSelectedPlan(packagePhotoItem.price));
        } else if (AddonData.is_essential) {
          dispatch(updatePlanTotal(AddonData.price));
          dispatch(updateSelectedPlan(AddonData.price));
        }

        //handle downgrade from luxury
        if (luxuryItem) {
          if (luxuryItem.type === "included") {
            dispatch(updatePlanTotal(-priceDiff));
            dispatch(updateSelectedPlan(-priceDiff));
          }
          setValue(luxuryItem.code, false);
          dispatch(removeFromOrder(luxuryItem.code));
        }
      }

      if (AddonData.code === ProductCodes.LUXURY_PHOTOS) {
        if (AddonData.is_essential) {
          dispatch(updatePlanTotal(AddonData.price));
          dispatch(updateSelectedPlan(AddonData.price));
        }

        const cartItem = cart?.find(
          (item) => item.code === ProductCodes.UNLIMITED_PHOTOS
        );
        if (cartItem) {
          if (cartItem.type === "included") {
            dispatch(updatePlanTotal(-cartItem.price));
            dispatch(updateSelectedPlan(-cartItem.price));
          }
          setValue(cartItem.code, false);
          dispatch(removeFromOrder(cartItem.code));
        }
      }

      if (
        AddonData.code === ProductCodes.EXPRESS_MATTERPORT_3D_FLOOR_PLAN ||
        AddonData.code === ProductCodes.PREMIUM_MATTERPORT_3D_FLOOR_PLAN
      ) {
        const cartItem2D = cart?.find(
          (item) => item.code === ProductCodes.FLOOR_PLAN_2D
        );
        if (cartItem2D) {
          setValue(cartItem2D.code, false);
          dispatch(removeFromOrder(cartItem2D.code));
        }
      }

      if (data.distance_charge) {
        dispatch(addToDistance());
      }

      if (postCode.includes(AddonData.code)) {
        postCheck('add');
      }
    };

    const handleRemoveFromOrder = () => {
      if (invTypesToCheckChargeForOne.includes(AddonData.code)) {
        if (
          invItemOrder &&
          invItemOrder.length > 1 &&
          invItemOrder[0] === AddonData.code
        ) {
          // all  invTypesToCheckChargeForOne items in the cart
          const matchingItems = cart.filter((item) =>
            invTypesToCheckChargeForOne.includes(item.code as ProductCodes)
          );

          // Remove items with the same code as AddonData.code
          const filteredItems = matchingItems.filter(
            (item) => item.code !== AddonData.code
          );

          let firstItemUpdated = false;

          // Iterate over filteredItems and remove them from the order
          filteredItems.forEach((item) => {
            dispatch(removeFromOrder(item.code));
          });

          // Iterate over filteredItems again to update the price of the first item to 25
          filteredItems.forEach((item) => {
            if (!firstItemUpdated) {
              item.price = AddonData.price;
              item.initialPrice = AddonData.initialPrice;
              firstItemUpdated = true;
            }
          });

          filteredItems.forEach((item) => {
            dispatch(addToOrder(item));
          });
          // here i want to loop through cart and collect cart items where  invTypesToCheckChargeForOne.includes(cart.code) and return them in an array
        }
        const customEvent = new CustomEvent(
          "invTypesToCheckChargeForOneRemoved",
          {
            detail: { code: AddonData.code },
          }
        );
        window.dispatchEvent(customEvent);
        dispatch(getInvOrder());
      }

      if (postTypesOnlyToCheck.includes(AddonData.code)) {
        dispatch(
          removeInvItemOnly(findContainedOption(AddonData.code, optionsToCheck))
        );
      }

      if (
        AddonData.code === ProductCodes.PREMIUM_MATTERPORT_3D_FLOOR_PLAN ||
        AddonData.code === ProductCodes.EXPRESS_MATTERPORT_3D_FLOOR_PLAN
      ) {
        const cartItem2D = cart?.find(
          (item) => item.code === ProductCodes.FLOOR_PLAN_2D
        );
        if (cartItem2D) {
          setValue(cartItem2D.code, false);
          dispatch(removeFromOrder(cartItem2D.code));
        }
      }

      if (postTypesToCheck.includes(AddonData.code)) {
        dispatch(removePost(AddonData.code));

        const customEvent = new CustomEvent("postRemoved", {
          detail: { postType: AddonData.code },
        });
        window.dispatchEvent(customEvent);
      }

      if (AddonData.code === ProductCodes.RENTAL_RIDER) {
        dispatch(clearRentalRiderSelection());
      }

      setChecked(false);
      setStyles("addon-inactive");
      setDiabled(false);
      setCounter(0);
      dispatch(removeFromOrder(data.code));
      // if (post && postCode.includes(post.code)) {
      //   if (unselectPackage.length > 0 && cart.find(item => item.code !== unselectPackage[0].code)) {
      //     const previouslySelected = cart.find(item => postCode.includes(item.code) && !unselectPackage.find(pkg => pkg.code === item.code));
      //     if (previouslySelected) {
      //       dispatch(updateCartItemPrice(previouslySelected.code, previouslySelected.price - post.price));
      //     }

      //   } else {
      //     const newPackage = cart.find(
      //       item => postCode.includes(item.code)
      //     );
      //     if (newPackage) {
      //       const discountedPrice = newPackage.initialPrice - post.initialPrice;
      //       dispatch(updateCartItemPrice(newPackage.code, discountedPrice));
      //     }
      //   }

      // }
      // removing sub_products
      if (data.sub_products && Array.isArray(data.sub_products)) {
        data.sub_products.forEach((subProduct) => {
          const { code } = subProduct;
          dispatch(removeFromOrder(code));
          setValue(code, false);
        });
      }

      if (data.distance_charge) {
        dispatch(removeFormDistance());
      }

      if (postCode.includes(AddonData.code)) {
        postCheck('remove');
      }
    };

    if (checked) {
      await handleAddToOrder();
    } else {

      await handleRemoveFromOrder();
    }
  };

  const renderPopOverBody = (AddonData) => {
    switch (AddonData.view_type) {
      // case "text":
      //   return (
      //     <>
      //       <span style={{ color: "red", textAlign: "center" }}>
      //         {addLineBreaks(AddonData.description, 60).map((line, index) => (
      //           <p key={index} dangerouslySetInnerHTML={{ __html: line }} />
      //         ))}
      //       </span>
      //     </>
      //   );
      case "image":
        return (
          <>
            <Carousel style={{ maxWidth: "20vw", maxHeight: "40vh" }}>
              {AddonData.product_photos &&
                AddonData.product_photos.length > 0 &&
                AddonData.product_photos.map((image, index) => (
                  <Carousel.Item key={index}>
                    <img
                      className="overlay-dark d-block w-100"
                      src={image.image_url}
                      alt={image.discription}
                    />
                  </Carousel.Item>
                ))}
            </Carousel>
          </>
        );
      case "exURL":
        return (
          <iframe
            width="853"
            height="480"
            src={AddonData.button_action}
            allow="xr-spatial-tracking"
          ></iframe>
        );
      case "video":
        if (AddonData.product_videos.length > 0) {
          return (
            <Vimeo video={AddonData.product_videos[0]?.url}
              controls={true}
              showTitle={true}
              autoplay={true}
            />
          )
        } else {
          return '';
        }

      default:
        return '';
    }
  };

  const handleUpload = (files: File[]) => {
    UploadService.uploadMLSFile(files).then(
      (response) => {
        const fileUrl = response.data.data.file_url_slug;

        dispatch(
          updateMeta(ProductCodes.MLS_ENTRY, {
            mls: {
              ...cart?.find((item) => item.code === ProductCodes.MLS_ENTRY)
                ?.meta?.mls,
              mls_upload: fileUrl,
            },
          })
        );

        return Promise.resolve();
      },
      (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();

        // Handle error as needed
        console.error("Error uploading file:", message);
      }
    );
  };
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


  const renderMeta = (
    AddonData,
    counter,
    control,
    setValue,
    checked,
    playingTrack
  ) => {

    switch (AddonData.code) {

      case ProductCodes.VIRTUAL_STAGING:
        return <ImageCarousel items={themes} />;
      case ProductCodes.VIRTUAL_TWILIGHT:
        return <ImageCarousel items={hues} />;

      case ProductCodes.COMMUNITY_PHOTOS:
        return (
          <Row className="rl-community-block">
            <Col className="mb-3 form-group rl-asterisk-input">
              <FormInputText
                name={`community_photos.community_name` as const}
                control={control}
                label="Community Name"
                onBlur={(e) => communityNameHandler(e)}
              />
            </Col>
          </Row>
        );
      case ProductCodes.MLS_ENTRY:
        return (
          <div className="rl-installation-mls">
            <Row className="mls-check-row mb-2 rl-form-fstline">
              <Col className="col-3">
                <h4>ENTER MLS FOR</h4>
              </Col>
              <Col className="col-9">
                <FormInputRadio
                  name="mls_entry_option"
                  control={control}
                  options={mslEntryOptions}
                  setValue={setValue}
                  defaultValue={"myself"}
                  customOnChange={(e) => handleMLSEntry(e)}
                />
              </Col>
            </Row>

            <Row className="rl-mls-radio-group">
              <Col>
                <FormInputRadio
                  name="mls_type"
                  control={control}
                  options={mslType}
                  setValue={setValue}
                  defaultValue={"full"}
                  customOnChange={(e) => handleMLSType(e)}
                />
              </Col>
            </Row>

            {/*<Row className="mb-1 rl-mls-user flex_center">*/}
            {/*  <Col className="col-md-auto">*/}
            {/*    <FormInputText*/}
            {/*      onBlur={(e) => mlsNameHandler(e, mlsUserType)}*/}
            {/*      name={*/}
            {/*        mlsUserType === "myself"*/}
            {/*          ? "mls_username"*/}
            {/*          : "mls_other_agent_username"*/}
            {/*      }*/}
            {/*      control={control}*/}
            {/*      placeholder={*/}
            {/*        mlsUserType === "myself"*/}
            {/*          ? "Enter MLS Username"*/}
            {/*          : "Enter Other Agent MLS Username"*/}
            {/*      }*/}
            {/*      label={*/}
            {/*        mlsUserType === "myself"*/}
            {/*          ? "MLS Username"*/}
            {/*          : "Other Agent MLS Username"*/}
            {/*      }*/}
            {/*    />*/}
            {/*  </Col>*/}
            {/*  <Col className="col-md-auto">*/}
            {/*    <FormInputText*/}
            {/*      onBlur={(e) => mlsPasswordHandler(e, mlsUserType)}*/}
            {/*      name={*/}
            {/*        mlsUserType === "myself"*/}
            {/*          ? "mls_password"*/}
            {/*          : "mls_other_agent_password"*/}
            {/*      }*/}
            {/*      control={control}*/}
            {/*      label={*/}
            {/*        mlsUserType === "myself"*/}
            {/*          ? "MLS Password"*/}
            {/*          : "Other Agent MLS Password"*/}
            {/*      }*/}
            {/*      placeholder={*/}
            {/*        mlsUserType === "myself"*/}
            {/*          ? "Enter MLS Password"*/}
            {/*          : "Enter Other Agent MLS Password"*/}
            {/*      }*/}
            {/*      type="text"*/}
            {/*    />*/}
            {/*  </Col>*/}
            {/*</Row>*/}
          </div>
        );
      case ProductCodes.CO_LISTER:
        return (
          <div className="rl-add-co-lister">
            <Row className="mb-1 rl-mls-user flex_center">
              <Col className="col-md-auto">
                <FormInputText
                  name={`mls_co_lister.co_lister_username` as const}
                  control={control}
                  label="Co-Lister MLS Username/ID"
                  placeholder="Co-Lister MLS Username/ID"
                  onBlur={(e) => colisterNameHandler(e)}
                />
              </Col>

              <Col className="col-md-auto">
                <FormInputText
                  name={`mls_co_lister.co_lister_password` as const}
                  control={control}
                  label="Co-lister First and Last Name"
                  placeholder="Co-lister First and Last Name"
                  type={"text"}
                  onBlur={(e) => colisterPasswordHandler(e)}
                />
              </Col>
            </Row>
          </div>
        );
      case ProductCodes.PUBLIC_REMARKS:
        return (
          <div className="rl-add-co-lister rl-public-remarks">
            <Row className="mb-1 rl-mls-user flex_center">
              <Col className="col-md-auto rl-input-text">
                <FormInputTextArea
                  name={`mls_public_remarks.pr_description` as const}
                  control={control}
                  label="Public Remarks"
                  placeholder="Any special features you want to highlight in the description"
                  onBlur={(e) => publicRemarksNameHandler(e)}
                />
              </Col>

            </Row>
          </div>
        );

      // case ProductCodes.PREMIUM_WALKTHROUGH_VERTICAL_REEL:
      // case ProductCodes.PREMIUM_WALKTHROUGH_HORIZONTAL_VIDEO:
      // case ProductCodes.PREMIUM_WALKTHROUGH_VERTICAL_HORIZONTAL:
      // case ProductCodes.EXPRESS_WALKTHROUGH_VERTICAL_REEL:
      // case ProductCodes.EXPRESS_WALKTHROUGH_HORIZONTAL_VIDEO:
      // case ProductCodes.EXPRESS_WALKTHROUGH_VERTICAL_HORIZONTAL:
      //   return (
      //     <VideoAddon
      //       addOnData={AddonData}
      //       // setValue={setValue}
      //       playingTrack={playingTrack}
      //     // Handle specific behavior for these video addons here
      //     />
      //   );

      case ProductCodes.STANDARD_POST:
      case ProductCodes.OVER_THE_WALL:
      case ProductCodes.H_FRAME_LUX:
      case ProductCodes.INSTALL_SIGN_ONLY:
      case ProductCodes.INSTALL_RIDER_ONLY:
      case ProductCodes.INSTALL_LOCKBOX_ONLY:
        return (
          <Installation
            name={AddonData.code}
            setValue={setValue}
            checkedStatus={checked}
            hasInstQty={hasInstQty}
          />
        );
      case ProductCodes.RENTAL_RIDER:
        return (
          <RentalRider
            name={AddonData.code}
            setValue={setValue}
            checkedStatus={checked}
            hasInstQty={hasInstQty}
          />
        );

      default:
        return null;
    }
  };

  let popOverBody = renderPopOverBody(AddonData);
  let meta = renderMeta(
    AddonData,
    counter,
    control,
    setValue,
    checked,
    playingTrack
  );

  return (
    <>
      <div className={`addons-flex py-0 px-2 ${styles} `}>
        <Row className={`rl-addons-row flex_center`}>
          {AddonData.name === 'Public Remarks' ?
            <Col xs={12} className="flex_center">
              {cart?.find((item) => item.code === ProductCodes.MLS_ENTRY) && (
                <Col className="rl-mls-input-form">
                  <div>
                    <div className="mb-3 rl-mls-input">
                      Upload MLS Input Form <span>(Optional)</span>
                    </div>
                    <div className="rl-mls-fileupload-input">
                      <UploadComponent
                        onUpload={handleUpload}
                        onDelete={handleFileDelete}
                        showEditButton={false}
                      />
                    </div>
                  </div>
                </Col>

              )}
            </Col>
            :

            <Col xs={9} className="flex_center">

              <FormInputCheckbox
                type={
                  isCircular &&
                    !(
                      AddonData.code === ProductCodes.AGENT_MIC_OVER_EXPRESS ||
                      AddonData.code === ProductCodes.AGENT_MIC_OVER_PREMIUM ||
                      AddonData.code === ProductCodes.AGENT_MIC_OVER_SOCIAL ||
                      AddonData.code === ProductCodes.SCENIC_VIEWS ||
                      AddonData.code === ProductCodes.DRONE_LOT_LINES ||
                      AddonData.code === ProductCodes.DRONE_VIDEO_LOT_LINES
                    )
                    ? "radio"
                    : "checkbox"
                }
                name={name}
                disabled={
                  (AddonData.code === ProductCodes.UNLIMITED_PHOTOS &&
                    is_essential &&
                    !! ( selectedPlan?.code ==="ala_carte"&& cart?.find(
                      (item) =>
                        item.code === ProductCodes.UNLIMITED_PHOTOS &&
                        item.type === "included"
                    ))) ||
                  (!!selectedPlan?.products?.find(
                    (item) => item.code === ProductCodes.UNLIMITED_PHOTOS
                  ) &&
                    !! ( selectedPlan?.code ==="ala_carte"&&  cart?.find(
                      (item) => item.code === ProductCodes.LUXURY_PHOTOS
                    )) &&
                    AddonData.code === ProductCodes.LUXURY_PHOTOS)
                  ||
                  ((AddonData.code !== ProductCodes.STANDARD_POST && AddonData.code !== ProductCodes.H_FRAME_LUX && AddonData.code !== ProductCodes.OVER_THE_WALL) &&
                    !!(selectedPlan?.code ==="ala_carte" && cart?.find(
                      (item) => item.code === AddonData.code && item.type === "included"
                    )))
                }
                control={control}
                label={AddonData.name}
                // label={
                //  (!!cart?.find(
                //     (item) => item.code === ProductCodes.UNLIMITED_PHOTOS
                //  ) ||
                //  !!selectedPlan?.products?.find(
                //     (item) => item.code === ProductCodes.UNLIMITED_PHOTOS
                //  )) && AddonData.code === ProductCodes.LUXURY_PHOTOS
                //     ? "Luxury Photos Upgrade"
                //     : AddonData.name
                // }
                icon={< CheckBoxOutlineBlankIcon />}
                checkedIcon={<CheckBoxIcon />}
                customOnChange={(event) => {
                  addOnClickedHandler(AddonData, event.target.checked);
                }}
              />


              {AddonData.name !== 'Public Remarks' &&
                isInfoVisible && (
                  <Col className="rl-info-icon">
                    <PopOver id={AddonData.id} title={AddonData.name} description={AddonData.description}>
                      {popOverBody}
                    </PopOver>
                  </Col>
                )}
              {counterAddons.includes(AddonData.code as ProductCodes) && (
                <Col>
                  <div className="counter-option">
                    <span className="rl-counter">
                      <Plus
                        className="mx-2"
                        onClick={() => {
                          handleIncrement(AddonData);
                        }}
                        style={{ display: "block" }}
                      />
                      <span>{counter}</span>
                      <Dash
                        onClick={() => {
                          handleDecrement(AddonData);
                        }}
                        className="mx-2"
                        style={{ display: "block" }}
                      />
                    </span>
                  </div>
                </Col>
              )}
            </Col>
          }

          <Col xs={3} className="text-end">
            {(AddonData.name !== 'Public Remarks') ?
              // !is_essential ? (
                <p className="my-auto rl-price-text">
                  <span>$</span>
                  {(() => {
                    // Case 1: If "express_matterport_3d_floor_plan" or premium_matterport_3d_floor_plan is in the cart and AddonData.code is "2d_floor_plan"
                    if (
                      cart?.find(
                        (item) =>
                          item.code ===
                          ProductCodes.EXPRESS_MATTERPORT_3D_FLOOR_PLAN ||
                          item.code ===
                          ProductCodes.PREMIUM_MATTERPORT_3D_FLOOR_PLAN
                      ) &&
                      AddonData.code === ProductCodes.FLOOR_PLAN_2D
                    ) {
                      return AddonData.price * 0.5;
                    }
                    // if (
                    //   (!!cart?.find(
                    //      (item) => item.code === ProductCodes.UNLIMITED_PHOTOS
                    //   ) ||
                    //   !!selectedPlan?.products?.find(
                    //     (item) => item.code === ProductCodes.UNLIMITED_PHOTOS
                    //   )) &&
                    //   AddonData.code === ProductCodes.LUXURY_PHOTOS
                    // ) {
                    //   return AddonData.price - unlimitedRetailPrice;
                    // }

                    if (packageWithPost && postTypesOnlyToCheck.includes(AddonData.code as ProductCodes)) {
                      return 0;
                    }

                    if (invTypesToCheckChargeForOne.includes(AddonData.code as ProductCodes) &&
                      invItemOrder &&
                      invItemOrder.length &&
                      invItemOrder[0] === AddonData.code
                    ) {
                      // addon price can is set by admin dashboard requirement is to make it 25 for now (managed by dashboard)
                      return AddonData.price;
                    }
                    if (
                      invTypesToCheckChargeForOne.includes(AddonData.code as ProductCodes) &&
                      invItemOrder &&
                      invItemOrder.length &&
                      invItemOrder[0] !== AddonData.code
                    ) {
                      return 0;
                    }

                    // Default case: If none of the conditions are met
                    return AddonData.initialPrice;
                  })()}
                  {AddonData.unit && AddonData.unit === ChargeType.PER_PHOTO && (
                    <span className="rl-per-option">{AddonData.unit}</span>
                  )}
                </p>
              // ) : (
              //   <span className="rl-addon-help-text">
              //     Included in <br />
              //     Package
              //   </span>
              // )
              : ' '}
          </Col>




        </Row>
      </div>
      <div key={AddonData.code}>
        {cart?.find((item) => item.code === AddonData.code) && meta}
      </div>
    </>
  );
};

export default AddonComp;
