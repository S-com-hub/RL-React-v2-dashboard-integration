import { useDispatch, useSelector } from "react-redux";
import { PropertyDetailModel } from "../client/model/PropertyDetail";
import { addPlanRequestData, addPropertyDetail } from "../redux/order/order.actions";
import { setSelectedPlan } from "../redux/plan/plan.actions";
import { PackageCodes } from "../shared/enums/product-code";
import { RootState } from "../redux/store";

export const usePropertyOperations = () => {
  const dispatch = useDispatch<any>();
  const customerDetailPage = useSelector(
    (state: RootState) => state.order.CustomerDetailList
  );

  const addPropertyData = async () => {
    let accessTime;
    if (customerDetailPage?.listing?.access_time) {
      accessTime = customerDetailPage?.listing?.access_time.split(',');
    }

    const propertyData: PropertyDetailModel = {
      property_address: customerDetailPage?.listing?.address,
      unit: customerDetailPage?.listing?.unit,
      city: customerDetailPage?.listing?.city,
      state: customerDetailPage?.listing?.state,
      zip_code: customerDetailPage?.listing?.zip_code,
      lat: customerDetailPage?.listing?.lat,
      lng: customerDetailPage?.listing?.lng,
      access_gate_code: customerDetailPage?.listing?.access_gate_code || 'no',
      access_access_date_unix: customerDetailPage?.listing?.access_date,
      prop_list_price: customerDetailPage?.listing?.list_price ? +customerDetailPage?.listing?.list_price : undefined,
      prop_beds: customerDetailPage?.listing?.bed_number ? +customerDetailPage?.listing?.bed_number : undefined,
      prop_baths: customerDetailPage?.listing?.bath_number ? +customerDetailPage?.listing?.bath_number : undefined,
      post_install_date: customerDetailPage?.listing?.post_install_date === 'Same Day as Other Services' ? null : customerDetailPage?.listing?.post_install_date,
      access_access_time_choice_1: accessTime?.[0],
      access_access_time_choice_2: accessTime?.[1],
      access_alarm_code: customerDetailPage?.listing?.alarm_code || 'no',
      access_prop_info: customerDetailPage?.listing?.access_special,
      mls_sale_rent_option: customerDetailPage?.listing?.sale_type,
      access_special_instructions: customerDetailPage?.listing?.access_special,
      square_foot: customerDetailPage?.listing?.square_footage,
      market_id: customerDetailPage?.listing?.market_id,
      mls_entry_option: customerDetailPage?.listing?.mls_enter,
      mls_other_agent_username: customerDetailPage?.listing?.mls_other_agent_username,
      mls_other_agent_password: customerDetailPage?.listing?.mls_other_agent_password,
      access_accessor: customerDetailPage?.listing?.access_type,
      occupancy: customerDetailPage?.listing?.occupancy,
      access_prop_type: customerDetailPage?.listing?.property_type,
      parent_listing_id: customerDetailPage?.listing?.id,
    };
    dispatch(addPropertyDetail(propertyData));
  };

  const addPlanRequestedData = async () => {
    dispatch(
      addPlanRequestData({
        square_foot: customerDetailPage?.listing?.square_footage,
        zip_code: customerDetailPage?.listing?.zip_code,
        ...(customerDetailPage?.listing?.coupon_code && {
          discount_code: customerDetailPage?.listing?.coupon_code,
        }),
        access_prop_type: customerDetailPage?.listing?.property_type,
        property_address: customerDetailPage?.listing?.address,
        state: customerDetailPage?.listing?.state,
        city: customerDetailPage?.listing?.city,
        unit: customerDetailPage?.listing?.unit,
      })
    );
  };

  const setAlaPlan = async () => {
    dispatch(
      setSelectedPlan({
        id: 0,
        name: "A la carte",
        products: [],
        type: "Ala Carte",
        price: 0,
        save: 0,
        code: PackageCodes.ALA_CARTE,
        time: 0,
      })
    );
  };

  return { addPropertyData, addPlanRequestedData, setAlaPlan };
};
