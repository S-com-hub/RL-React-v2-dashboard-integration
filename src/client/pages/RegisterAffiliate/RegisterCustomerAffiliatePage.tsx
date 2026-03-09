import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../../redux/store";
import { UserProfileModel } from "../../../shared/model/UserProfile";
import { Row, Col, ButtonGroup, Form, Modal, ListGroup } from "react-bootstrap";
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { transformEnumToOption, transformNameAndIdToOption } from "../../../utils/DropdownOptions";
import { yupResolver } from "@hookform/resolvers/yup";
import { CustomerAffiliateRegistrationForm, CustomerAffiliateRegistrationSchema } from "./CustomerAffiliateRegistrationSchema";
import { toast } from "react-toastify";
import { AffiliateModel } from "../../../admin/models/AffiliateModel";
import { MarketModel } from "../../../shared/model/Market";
import {
  addUnderscore, invImageURL,
  makeUpperCaseAfterCommas,
  numsOnly,
  removeUnderscore,
  phoneNumberRawFormat,
  makeValidName
} from "../../../utils/TextFormat";
import { formatPhoneNumber } from "../../../utils/Validations";
import { AffiliateType } from '../../../enums/affiliate-type.enum';
import { AffiliateStatus } from '../../../enums/affiliate-status.enum';
import { AffiliateTier } from '../../../enums/affiliate-tier.enum';
import { AffiliateConfig } from "../../../constants/affiliate.constant";
import Affiliate from "../../../admin/pages/ManageAffiliates/AffiliateForm";
import {
  getAffiliateById,
  resetAffiliateState,
  updateAffiliate,
  createAffiliate,
} from "../../../redux/affiliate/affiliate.actions";
import { 
  selectAffiliateById,
  getAffiliateConfig
} from "../../../redux/affiliate/affiliate.selectors";
import {
  refreshLogin,
} from "../../../redux/auth/auth.actions";

interface RegisterCustomerAffiliatePageProps {
    currentUser: UserProfileModel
}

const RegisterCustomerAffiliatePage: React.FunctionComponent<RegisterCustomerAffiliatePageProps> = ({
    currentUser,
}) => {
  // state
  const dispatch: Dispatch<any> = useDispatch();
  const navigate = useNavigate();

  const marketList: MarketModel[] = useSelector(
    (state: RootState) => state.market.marketList
  );

  const affiliateConfig: AffiliateConfig = useSelector(getAffiliateConfig);
  
  React.useEffect(() => {
    if(currentUser) {
      initRegistrationForm();
    }
  }), [currentUser];

  React.useEffect(() => {
      if (marketList) {
        const marketOptionsDropDown = transformNameAndIdToOption(marketList);
        setMarketOptions(marketOptionsDropDown);
      }
  }, [marketList]);
  
  const [marketOptions, setMarketOptions] = React.useState<any>([]);
  const [marketId, setMarket] = React.useState();

  const getCustomerLabel = (customer: any) => {
    if (customer) {
      return `${customer.first_name || ""} ${customer.last_name || ""}`;
    }
    return '';
  } 

  // initialize registration form
  const initRegistrationForm = () => {
    setValue("name", getCustomerLabel(currentUser));
    setValue("email", currentUser.email || "");
    setValue("phone", formatPhoneNumber(currentUser.phone || ""));
    if(currentUser.market_id) {
      setValue("market_id", Number(currentUser.market_id));
    }
    setMarket(currentUser.market);
  }
  const methods = useForm<CustomerAffiliateRegistrationForm>({
    resolver: yupResolver(CustomerAffiliateRegistrationSchema()),
  });

  const { handleSubmit, control, reset, setValue, getValues, watch } = methods;
  
    const handleMarketChange = async (e: any) => {
    setMarket(e.target.value);
  };

  const onSubmit = async (data: CustomerAffiliateRegistrationForm) => {
        toast.dismiss();

        let AffiliateData: AffiliateModel;

        AffiliateData = {
        name: data.name,
        email: data.email,
        phone: phoneNumberRawFormat(data.phone),
        affiliate_type: AffiliateType.agent,
        affiliate_status: AffiliateStatus.active,
        affiliate_tier: AffiliateTier.normal,
        market_id: data.market_id ? Number(data.market_id) : null,
        customer_id: Number(currentUser.id),
        affiliate_link: `${affiliateConfig.baseUrl}/${makeValidName(data.name)}`,
        };

        try {
            await dispatch(createAffiliate(AffiliateData));
            await dispatch(refreshLogin());
            await navigate('/affiliate-dashboard');
        } catch (error) {
            toast.warning(error, { autoClose: false });
        }
    }

  return (
    <div className="register-affiliate-page rl-customer-form">
        <Form
          onSubmit={handleSubmit(onSubmit)}
          className="form"
          autoComplete="off"
        >
            <h1><strong>Register as an Affiliate!</strong></h1>
            <Row className="mb-4 d-flex justify-content-center">
              <Col xl={6} lg={6} md={6} xs={12} className="d-flex justify-content-center">
                  <h2><strong>Maximize your earnings!</strong></h2>
              </Col>
            </Row>
            <Row className="mb-4 d-flex justify-content-center">
              <Col xl={6} lg={6} md={6} xs={12} className="d-flex justify-content-center fs-4">
                  As an affiliate, you will earn credits for every order placed by your referrals. The key to the referral program
                  is the landing page. After you register as an affiliate, a landing page will be created for you.  Using the web address of the landing page as
                  a sales tool, you invite propects to register as customers with Rocket Lister. That's it!  Once your prospect pushes the "Register Now" button on your
                  landing page, you start earning!  
              </Col>
            </Row>
            <Row className="mb-4 d-flex justify-content-center">
              <Col xl={6} lg={6} md={6} xs={12} className="d-flex justify-content-center">
                <h2>Program Summary</h2>
              </Col>
            </Row>
            <Row className="mb-4 d-flex justify-content-center">
              <Col xl={6} lg={6} md={6} xs={12} className="d-flex justify-content-center fs-4">
                <ul>
                  <li>Credits are worth ${affiliateConfig.creditValue} each and can be used when ordering products from Rocket Lister</li>
                  <li>Each order an affiliate makes earns {affiliateConfig.tierConfigs[AffiliateTier.normal].creditsPerOrder} credits</li>
                  <li>Earn more credits with each referral order after reaching certain goals:</li>
                  <ul>
                    <li>Bronze: {affiliateConfig.tierConfigs[AffiliateTier.bronze].creditsPerOrder} credits/order after {affiliateConfig.tierConfigs[AffiliateTier.bronze].referralThreshold} referral orders</li>
                    <li>Silver: {affiliateConfig.tierConfigs[AffiliateTier.silver].creditsPerOrder} credits/order after {affiliateConfig.tierConfigs[AffiliateTier.silver].referralThreshold} referral orders</li>
                    <li>Gold: {affiliateConfig.tierConfigs[AffiliateTier.gold].creditsPerOrder} credits/order after {affiliateConfig.tierConfigs[AffiliateTier.gold].referralThreshold} referral orders</li>
                  </ul>
                </ul>
              </Col>
            </Row>
            <Row className="mb-4 d-flex justify-content-center">
              <Col xl={6} lg={6} md={6} xs={12} className="d-flex justify-content-center fs-4">
                  See program details for a complete list of affiliate program terms.  Register as an affiliate today!
              </Col>
            </Row>
            <Row className="mb-4">
              <Col xl={3} lg={4} md={6} xs={12} className="form-group rl-dropdown-content rl-dropdown-multilist rl-select-noinput">
                <FormInputDropdown
                  placeholder="Assign Market"
                  name="market_id"
                  control={control}
                  label="Select Market"
                  options={marketOptions}
                  setValue={setValue}
                  customOnChange={(e) =>
                    handleMarketChange(e)
                  }
                  defaultValue=""
                  showEndAdornment={false}
                />
              </Col>
            </Row>
            <Row className="mx-4 rl-modal-btn">
              <Col md={12} className="rl-button-group ">
                <CustomButton type="submit" className="rl-btn-primary mx-2">
                  Register Now
                </CustomButton>
                <CustomButton className="rl-btn-secondary" onClick={
                    () => {
                      navigate(-1);
                    }
                  }>
                  Cancel
                </CustomButton>
              </Col>
            </Row>
        </Form>
    </div>
  );
};

export default RegisterCustomerAffiliatePage;
