import React from "react";
import { Route, useNavigate, Routes } from "react-router-dom";
import { Container } from "react-bootstrap";

import { connect } from "react-redux";
import { createStructuredSelector } from "reselect";
import Spinner from "../../shared/components/Spinner/Spinner";
import { withRouter } from "../../hoc/withRouter/withRouter";

const OrderSummary = React.lazy(
  () => import("../pages/OrderSummary/OrderSummary")
);


interface OrderSummaryContainerProps {}
interface OrderSummaryContainerState {}

class OrderSummaryContainer extends React.Component<
  OrderSummaryContainerProps,
  OrderSummaryContainerState
> {
  state = {};
  render() {
    return (
      <Container className="rl-order-summary-container">
        <React.Suspense
          fallback={
            <>
              <Spinner />
            </>
          }
        >
          <Routes>
            <Route path="/order-summary" element={<OrderSummary />} />
          </Routes>
        </React.Suspense>
      </Container>
    );
  }
}
const mapStateToProps = createStructuredSelector({});

export default withRouter(connect(mapStateToProps)(OrderSummaryContainer));
