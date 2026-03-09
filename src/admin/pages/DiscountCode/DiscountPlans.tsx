import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";
// redux
import { useDispatch, useSelector } from "react-redux";
// modals
import { PackageModel } from "../../../shared/model/Package";
import { RootState } from "../../../redux/store";
import { getPlans, resetPlanState } from "../../../redux/plan/plan.actions";
import { Col, Row } from "react-bootstrap";
import DiscountPlan from "./DiscountPlan";
import DiscountPlanView from "./DiscountPlanView";
import { resetDiscountState } from "../../../redux/discount/discount.action";

interface DiscountPlanProps {
  agent_id?: any;
  brokerage_id?: any;
  title_company_id?: any;
  discount_id?: any;
  market_id?: any;
  editable?: boolean;
  onNewPriceReceived?: any;
}

const DiscountPlans: React.FunctionComponent<DiscountPlanProps> = ({
  agent_id,
  brokerage_id,
  title_company_id,
  market_id = 3,
  discount_id = 0,
  editable = true,
  onNewPriceReceived,
}) => {
  // store
  const dispatch: Dispatch<any> = useDispatch();

  const plansList: PackageModel[] = useSelector(
    (state: RootState) => state.plan.plans
  );

  //  clean up
  // React.useEffect(() => {
  //   return () => {
  //     dispatch(resetDiscountState());

  //   };
  // }, []);

  React.useEffect(() => {
    let filterObject = {
      brokerage_id,
      customer_id: agent_id,
      discount_id,
    };
    dispatch(resetPlanState());
    dispatch(getPlans(filterObject));
  }, []);

  const onSetNewPrice = (data: any) => {
    onNewPriceReceived(data);
  };

  return (
    <div>
      <div className="rl-admins-list rl-common-content mb-5">
        <Row className="mb-4 mt-4">
          <Col lg={12} md={12} xs={12}>
            {plansList &&
              plansList.map((plan, index) => {
                return (
                  <div key={index} className="mb-3 mt-3">
                    {editable ? (
                      <DiscountPlan
                        discount_id={discount_id}
                        activePackage={plan}
                        market_id={market_id}
                        onPriceChange={(data) => onSetNewPrice(data)}
                      />
                    ) : (
                      <DiscountPlanView
                        activePackage={plan}
                        // onPackageSelect={(data) => onPackageSelectHandler(data)}
                      />
                    )}
                  </div>
                );
              })}
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default DiscountPlans;
