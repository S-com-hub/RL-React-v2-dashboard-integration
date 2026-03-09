import * as React from "react";
import { connect } from "react-redux";
import { Routes, Route } from "react-router-dom";
import { createStructuredSelector } from "reselect";
import { withRouter } from "../../hoc/withRouter/withRouter";
import { selectDistanceChargeList } from "../../redux/distanceCharge/distanceCharge.selectors";
import { DistanceChargeModel } from "../models/DistanceCharge";

const DistanceChargesList = React.lazy(
  () => import("../pages/DistanceCharges/DistanceChargesList")
);

interface DistanceChargesContainerProps {
  distanceChargeData: DistanceChargeModel[];
}

interface DistanceChargesContainerState { }

class DistanceChargesContainer extends React.Component<
  DistanceChargesContainerProps,
  DistanceChargesContainerState
> {
  state = {

  };
  render() {
    return (
      <Routes>
        <Route
          path="/*"
          element={
            <DistanceChargesList />
          }
        />
      </Routes>
    );
  }
}
const mapStateToProps = createStructuredSelector({
  distanceChargeData: selectDistanceChargeList,
});
export default withRouter(connect(mapStateToProps)(DistanceChargesContainer));

