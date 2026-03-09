import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";

// react-hook-form
import { yupResolver } from "@hookform/resolvers/yup";
import { FormOrderSummary, OrderSummarySchema } from "./OrderSummarySchema";
import { FormProvider, useForm, useWatch } from "react-hook-form";
// redux
import { RootState } from "../../../redux/store";
import { useDispatch, useSelector } from "react-redux";
// modals
import { PropertyDetailModel } from "../../model/PropertyDetail";
import { CartItemModel } from "../../model/CartItem";
import { PackageModel } from "../../../shared/model/Package";
// utils
// ui
import OrderDetailGrid from "./OrderDetailsGrid";
import CustomButton from "../../../shared/components/Button/CustomButton";
import Title from "../../../shared/components/Title/Title";
import { Col, Row } from "react-bootstrap";
import { CartX } from "react-bootstrap-icons";
import {
  checkoutOrder,
  getOrderSummarySnapshot,
  getAffiliateCreditBalance,
} from "../../../redux/order/order.actions";
import {
  getAffiliateConfig
} from "../../../redux/order/order.selector";
import { OrderSnapshotModel } from "../../model/OrderSnapshot";
import { PlanRequestModel } from "../../model/PlanRequest";
import { humanize } from "../../../utils/TextFormat";
import { postTypesToCheck } from "../../../constants/Consts";
import { AffiliateConfig } from "../../../constants/affiliate.constant";

import {
  AdditionalOrderItem,
  CheckoutModel,
  Listing,
  Lockbox,
  Post,
  Rider,
  Sign,
  InventoryInstruction, RentalRider
} from "../../model/Checkout";
import CreditCardContainer from "../../components/CreditCard/CardContainer";
import { ProductCodes } from "../../../shared/enums/product-code";
import { convertMetaModelToMetaCheckoutModel } from "../../../utils/MetaFormat";
import {databaseFormat, shortDate} from "../../../utils/DateFormat";
import { MissingInventory, MissingInventoryList } from "../../../redux/inst/missing-inventory";
import { AccessTimeUtil } from "../../../utils/AccessTimeUtil";
import ScrollToTop from "../../../shared/components/ScrollToTop/ScrollToTop";

interface OrderSummaryProps { }

const OrderSummary: React.FunctionComponent<OrderSummaryProps> = ({ }) => {
  // state
  const dispatch: Dispatch<any> = useDispatch();

  const selectedPlan: PackageModel = useSelector(
    (state: RootState) => state.plan.selectedPlan
  );

  const propDetails: PropertyDetailModel = useSelector(
    (state: RootState) => state.order.propertyDetail
  );

  const applyDistanceCharge: number = useSelector(
    (state: RootState) => state.order.applyDistanceCharge
  );
  const cart: CartItemModel[] = useSelector(
    (state: RootState) => state.order.cart
  );

  const orderSnap: OrderSnapshotModel = useSelector(
    (state: RootState) => state.order.orderSummary
  );

  const planReqData: PlanRequestModel = useSelector(
    (state: RootState) => state.order.planRequestData
  );
  const planProducts: any = useSelector(
    (state: RootState) => state.plan.selectedPlan.products
  );

  const currentUser: any = useSelector(
    (state: RootState) => state.auth.customer
  );

  const { signList, lockboxList, riderList, rentalRiderList, missingInventoryList } = useSelector(
    (state: RootState) => state.inst
  );

  const affiliateConfig: AffiliateConfig = useSelector(getAffiliateConfig);

  const [missingInventoryState, setMissingInventoryState] = React.useState(new MissingInventoryList());

  const methods = useForm<FormOrderSummary>({
    resolver: yupResolver(OrderSummarySchema),
    mode: "all",
  });

  const {
    handleSubmit,
    control,
    setValue,
    clearErrors,
    getValues,
    formState: { isValid, errors, isSubmitting },
  } = methods;

  // Combine all the lists into a single array
  const combinedList = [
    ...signList,
    ...lockboxList,
    ...riderList,
    ...rentalRiderList,
    ...MissingInventoryList.getInventoryItems(missingInventoryList)
  ].filter(
    (item) => item.quantity > 0
  );
  const postCode = ["new_standard_post", "new_h-frame/luxury", "new_over_the_wall"];
  const unselectPackage: CartItemModel[] = useSelector((state: RootState) => state.order.unselectedPackagePost);

  const adjustedGrossTotal = unselectPackage.reduce((total, unselectItem) => {
    const isInCart = cart.some((cartItem) => cartItem.code === unselectItem.code);
    const hasPostCodeInCart = cart.some((cartItem) => postCode.includes(cartItem.code));

    if (!isInCart && hasPostCodeInCart) {
      return total - unselectItem.price;
    }
    return total;
  }, +orderSnap?.netTotal || 0);
  // useState
 

  const [isMMorMLSIncluded, setIsMMorMLSIncluded] =
    React.useState<boolean>(false);
  React.useEffect(() => {
    const inCart = cart?.find((cartItem) => cartItem.code == "new_mls_entry");

    if (inCart !== undefined) {
      setIsMMorMLSIncluded(true);
    } else {
      setIsMMorMLSIncluded(false);
    }
  }, []);

  React.useEffect(() => {
    let customerId = currentUser?.id;
    if(customerId) {
      dispatch(getAffiliateCreditBalance(customerId));
    }
  },[currentUser, dispatch, propDetails]) ;


  const {
    primary_contact_name,
    primary_contact_email,
    primary_contact_phone,
    prop_list_price,
    prop_beds,
    prop_baths,
    mls_sale_rent_option,
    access_occupancy,
    access_gate_code,
    access_alarm_code,
    access_prop_type,
    access_accessor,
    access_access_date,
    access_special_instructions,
    access_access_time_choice_1,
    access_access_time_choice_2,
    appointment_confirmation,
    post_install_date,
    post_install_day,
    // order_only_primary,
    order_only_contact,
    order_only_contact_type,
    order_only_contact_name,
    order_only_contact_email,
    order_only_contact_phone,
    access_pets,
    property_address,
    access_prop_info,
    unit,
    state,
    zip_code,
    square_foot,
    city,
    market_id,
    mls_other_agent_username,
    mls_other_agent_password,
    mls_entry_option,
    prop_on_behalf,
    lockbox_code,
    access_cbs_code,
    occupancy,
    send_appt_confirm_to_occupant,
    contact_occupant_to_schedule,
    occupant_name,
    occupant_phone,
    occupant_email,
    parcel_number,
    parent_listing_id,
    key_transfer_service_note,
    access_door_code
  } = propDetails;

  const occupantContact = send_appt_confirm_to_occupant || contact_occupant_to_schedule || access_accessor === 'meet_occupant';
  // navigate
  let navigate = useNavigate();

  const handleCheckoutOrder = () => {
    const convertCartItemToOrderItem = (
      cartItem: CartItemModel
    ): AdditionalOrderItem => {
      return {
        product_id: cartItem.id,
        product_variant_id: cartItem.product_variant_id,
        qty: cartItem.quantity,
        code: cartItem.code,
        price: cartItem.price<cartItem.initialPrice?  cartItem.price :cartItem.initialPrice,
        time: cartItem.time,
        description: cartItem.name,
        meta: convertMetaModelToMetaCheckoutModel(cartItem.meta),
      };
    };

    // additional addons
    const additional_order_items: AdditionalOrderItem[] = cart
      .filter((cartItem) => cartItem.type !== "included")
      .map(convertCartItemToOrderItem);

    // package addons
    const package_order_items: AdditionalOrderItem[] = cart
      .filter((cartItem) => cartItem.type === "included")
      .map(convertCartItemToOrderItem);

    // community_name
    const community_item = cart?.find(
      (item) => item.code === ProductCodes.COMMUNITY_PHOTOS
    );
    const cartItemPostDate = cart?.find((item) => item.code === 'new_trip_fee');

    const calculateTomorrowsDate = () => {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      const yyyy = tomorrow.getFullYear();
      const mm = String(tomorrow.getMonth() + 1).padStart(2, '0'); 
      const dd = String(tomorrow.getDate()).padStart(2, '0');
    
      return `${yyyy}-${mm}-${dd}`;
    };

    const listing: Listing = {
      // occupancy: "tenant",
      address: (property_address || "") + (parcel_number ? " Parcel #:"+parcel_number : ""),
      unit_number: unit ? unit : '',
      city: city,
      state: state,
      zip_code: zip_code,
      square_footage: +square_foot,
      list_price: prop_list_price,
      access_type: access_accessor,
      access_info: access_prop_info || lockbox_code || access_cbs_code || access_door_code,
      access_special: access_special_instructions,
      //
      contact_selection: occupantContact ? "Occupant" : "Contact Agent",
      contact_name: occupantContact ? occupant_name : primary_contact_name,
      contact_phone: occupantContact ? occupant_phone : primary_contact_phone,
      contact_email: occupantContact ? occupant_email : primary_contact_email,
      //
      access_date: access_access_date ? databaseFormat(access_access_date) : null, 
      access_time: AccessTimeUtil.concat(access_access_time_choice_1, access_access_time_choice_2),
      //
      post_install_date: cartItemPostDate ? databaseFormat(post_install_date) : null,
      //
      post_install_day: cartItemPostDate ? post_install_day : 'Same Day as Other Services',
      access_time_date_more_important: appointment_confirmation,
      //
      occupancy: occupancy,
      //
      gate_code: access_gate_code,
      alarm_code: access_alarm_code,
      //
      dog_exists: "no",
      //
      bath_number: prop_baths,
      bed_number: prop_beds,
      //
      mls_number: 0,
      //
      community_name: community_item?.meta?.name,
      //
      amenities_access: "amenities_access",
      //
      property_type: access_prop_type,
      //
      building_number: unit ? "" + unit : "",
      sale_type: mls_sale_rent_option,
      is_hires: "",
      mls_enter: mls_entry_option,
      is_flyer_enabled: false,
      is_website_enabled: false,
      rider_text: "rider_text",
      marketing_alt: "",
      mls_other_agent_username: mls_other_agent_username,
      mls_other_agent_password: mls_other_agent_password,
      order_on_behalf_of: prop_on_behalf,
      source:"Web"
    };

    const inventoryInstructions: InventoryInstruction[] = MissingInventoryList.getInventoryInstructions(missingInventoryList)

    const lockboxItems: Lockbox[] = combinedList
      .filter((invType) => invType.type !== "sign" && invType.type !== "rider")
      .map((invType) => {
        return {
          type: invType.type,
          count: invType.quantity,
          customer_id: invType.customer_id
        };
      });

    const lockboxes = {
      items: lockboxItems,
      call_to_client_to_inventory_pickup: false,
    }


    const signs_items: Sign[] = combinedList
      .filter((invType) => invType.type === "sign")
      .map((invType) => {
        return {
          sign_id: invType.type_id,
          qty: invType.quantity,
        };
      });

    const signs = {
      items: signs_items,
      call_to_client_to_inventory_pickup: false,
    };

    const riders_items: Rider[] = combinedList
      .filter((invType) => invType.type === "rider" && invType.customer_id !== null)
      .map((invType) => {
        return {
          rider_id: invType.type_id,
          qty: invType.quantity,
          preference: invType.preference,
        };
      });

    const riders = {
      items: riders_items,
      call_to_client_to_inventory_pickup: false,
    };

    const rental_rider_items: RentalRider[] = combinedList.filter((invType) => invType.type === 'rider' && invType.customer_id == null && invType.quantity > 0)
      .map((invType) => {
        return {
          rider_id: invType.type_id,
          qty: invType.quantity,
          preference: invType.preference,
        }
      });

    const rentalRiders = {
      items: rental_rider_items,
    }

    const posts: Post[] = [];

    cart.forEach((cartItem) => {
      if (postTypesToCheck.includes(cartItem.code as ProductCodes)) {
        const post: Post = {
          post_type: cartItem.code,
          qty: cartItem.quantity,
          color: cartItem.meta?.color,
        };
        posts.push(post);
      }
    });

    const checkout_data: CheckoutModel = {
      // payment_details,
      time: +orderSnap?.time,
      total: adjustedGrossTotal,
      discount_code: planReqData?.discount_code,
      credits_used: orderSnap?.usedCredits,
      credit_value: orderSnap?.usedCredits * affiliateConfig.creditValue,
      package_id: selectedPlan?.id,
      market_id: market_id && market_id,
      square_foot: +planReqData?.square_foot,
      distance_charge: orderSnap?.distanceCharge,
      zip_code: planReqData?.zip_code?.toString(),
      additional_order_items,
      package_order_items,
      listing,
      lockbox: lockboxes,
      sign: signs,
      rider: riders,
      rental_riders: rentalRiders,
      post: posts,
      inventoryInstructions: inventoryInstructions,
      market_material: {},
      package_has_post: orderSnap?.package_has_post,
      send_confirmation_to_occupant: send_appt_confirm_to_occupant,
      contact_occupant_to_schedule: contact_occupant_to_schedule,
      parent_listing_id:parent_listing_id ? parent_listing_id :null,
      key_transfer_service_note: key_transfer_service_note
    };

    return checkout_data;
  };
  // const checkoutData = await handleCheckoutOrder();

  return (
    <div className="rl-order-summary">
      {/* <Title className="pageHeading">Confirm Information</Title> */}
      <Row className="order-summary mb-4 mt-5">
      <ScrollToTop/>
        <Col>
          <div className="orderSum-set rl-order-details">
            <div className="bg-lightGrey">
              <Col xs="12">
                <Title className="bgGrayTitle">Property Address</Title>
              </Col>
            </div>
            <Row className="padding-xy mb-3">
              <Col>
                <span className="font-greyLabel">PROPERTY ADDRESS</span>
                <br />
                <span className="font-black500">
                  {planReqData.property_address} {parcel_number ? "Parcel #:" + parcel_number : ""}<br />
                  {planReqData.city + ", " + planReqData.state + " " + planReqData.zip_code} <br />

                </span>
              </Col>
              {access_prop_type === "condo" ? (
                <Col>
                  <span className="font-greyLabel">UNIT #</span> <br />
                  <span className="font-black500">{planReqData.unit}</span>
                </Col>
              ) : null}

              {access_gate_code && (
                <Col>
                  <span className="font-greyLabel">GATE CODE</span> <br />
                  <span className="font-black500">{access_gate_code}</span>
                </Col>
              )}
              {access_alarm_code && (
                <Col>
                  <span className="font-greyLabel">ALARM CODE</span> <br />
                  <span className="font-black500">{access_alarm_code}</span>
                </Col>
              )}
            </Row>

            <Row className="padding-xy mb-3">
              {/* <Col>
              <span className="font-greyLabel">CURRENT OCCUPANT IS A</span>
              <br />
              <span className="font-black500">{access_occupancy}</span>
            </Col> */}
              <Col>
                <span className="font-greyLabel">PROPERTY TYPE</span> <br />
                <span className="font-black500">
                  {humanize(planReqData.access_prop_type)}
                </span>
              </Col>
              <Col md={4}>
                <span className="font-greyLabel">
                  HOW WILL WE ACCESS THE PROPERTY?
                </span>
                <br />
                <span className="font-black500">
                  {humanize(access_accessor)}
                </span>
              </Col>
              {isMMorMLSIncluded && (
                <Col>
                  <span className="font-greyLabel">LIST PRICE</span>
                  <br />
                  <span className="font-black500">{prop_list_price}</span>
                </Col>
              )}

              <Col>
                <span className="font-greyLabel">SQFT</span>
                <br />
                <span className="font-black500">{square_foot}</span>
              </Col>
              {isMMorMLSIncluded && (
                <>
                  <Col>
                    <span className="font-greyLabel">BEDS</span>
                    <br />
                    <span className="font-black500">{prop_beds}</span>
                  </Col>
                  <Col>
                    <span className="font-greyLabel">BATHS</span>
                    <br />
                    <span className="font-black500">{prop_baths}</span>
                  </Col>
                </>
              )}
            </Row>

            <Row className="padding-xy mb-3">
              {/* <Col>
              <span className="font-greyLabel">ARE PETS PRESENTS? </span>
              <br />
              <span className="font-black500">{access_pets}</span>
            </Col> */}

              <Col>
                <span className="font-greyLabel">DESIRED DATE OF SERVICE </span>
                <br />
                <span className="font-black500">
                  {access_access_date && shortDate(access_access_date)}
                </span>
              </Col>
              <Col>
                <span className="font-greyLabel">DESIRED TIME OF SERVICE</span>
                <br />
                <span className="font-black500">
                  {AccessTimeUtil.concat(access_access_time_choice_1, access_access_time_choice_2)}
                </span>
              </Col>
              {access_special_instructions && (
                <Col>
                  <span className="font-greyLabel">SPECIAL INSTRUCTIONS? </span>
                  <br />
                  <span className="font-black500">
                    {access_special_instructions}
                  </span>
                </Col>
              )}
            </Row>
          </div>
        </Col>

        {occupantContact && (
            <Col md={4}>
              <div className="orderSum-set">
                <div className="bg-lightGrey">
                  <Col xs="12">
                    <Title className="bgGrayTitle">{/*Primary */}Contact</Title>
                  </Col>
                </div>
                <Row className="padding-xy mb-3">
                  <span className="font-greyLabel">{/*PRIMARY */}CONTACT</span> <br />
                  <span className="font-black500">
                {occupantContact
                    ? occupant_name
                    : primary_contact_name}
              </span>
                </Row>
                <Row className="padding-xy mb-3">
                  <span className="font-greyLabel">{/*PRIMARY */}CONTACT EMAIL</span>
                  <br />
                  <span className="font-black500">
                {occupantContact
                    ? occupant_email
                    : primary_contact_email}
              </span>
                </Row>
                <Row className="padding-xy mb-3">
                  <span className="font-greyLabel">{/*PRIMARY */}CONTACT PHONE</span>
                  <br />
                  <span className="font-black500">
                {occupantContact
                    ? occupant_phone
                    : primary_contact_phone}
              </span>
                </Row>
              </div>
            </Col>
        )}

      </Row>
      {/* order summary */}

      {cart && cart.length == 0 && planProducts && planProducts.length == 0 ? (
        <>
          <Title className="bgGrayTitle">Your cart is empty!</Title>
          <span>
            <CartX style={{ fontSize: 50 }} />
          </span>
          <CustomButton
            className="rl-btn-primary"
            onClick={() =>
              navigate(
                +`/pricing/${selectedPlan.name}?square_foot=${planReqData.square_foot}&zipcode=${planReqData.zip_code}`
              )
            }
          >
            Add Service
          </CustomButton>
        </>
      ) : (
        <>
          {/* {" "} */}
          {/* <Title className="pageHeading pt-0 pb-2">Order Summary</Title> */}
          <Row className="order-summary rl-order-sum">
            <Col className="col-12">
              <div className="orderSum-set">
                <div className="bg-lightGrey">
                  <Col xs="12">
                    <Title className="bgGrayTitle">Order Summary</Title>
                  </Col>
                </div>
                <Row>
                  <Col className="rl-order-sum-table">
                    <OrderDetailGrid selectedPlan={selectedPlan} />
                  </Col>
                </Row>
              </div>
            </Col>
          </Row>
          <CreditCardContainer
            from={"order-summary"}
            onCancel={(key?:string) => key =='yes' ? navigate(`/pricing/${selectedPlan.code}/property-detail`,{state:{key:'yes'}}):navigate(`/pricing/${selectedPlan.code}/property-detail`)}
            parent_data={handleCheckoutOrder()}
          />
        </>
      )}
      <div className={'text-center'}>
        <a href="https://www.rocketlister.com/terms" target={'_blank'}>Terms of Service</a>
      </div>
    </div>
  );
};

export default OrderSummary;
