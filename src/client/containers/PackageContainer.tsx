import React from "react";
import { Route, Routes } from "react-router-dom";
import { Container } from "react-bootstrap";

import { createStructuredSelector } from "reselect";
import { connect } from "react-redux";
import Header from "../../shared/components/Header/Header";
import Spinner from "../../shared/components/Spinner/Spinner";
import { withRouter } from "../../hoc/withRouter/withRouter";

const PricingPage = React.lazy(
  () => import("../pages/Packages/Pricing/PricingPage")
);

const PackagePage = React.lazy(
  () => import("../pages/Packages/Package/PackagePage")
);
const PropertyDetailPage = React.lazy(
  () => import("../pages/PropertyDetail/PropertyDetailPage")
);

const ThankYou = React.lazy(() => import("../pages/ThankYou/ThankYou"));
const OrderSummaryContainer = React.lazy(
  () => import("./OrderSummaryContainer")
);

const MarketingMaterial = React.lazy(
  () => import("../pages/Packages/Package/MarketingMaterial")
);
interface PackageContainerProps {}

interface PackageContainerState {}

class PackageContainer extends React.Component<
  PackageContainerProps,
  PackageContainerState
> {
  constructor(props: PackageContainerProps) {
    super(props);
    this.state = {};
  }
  render() {
    return (
      <>
        <Header type="packages" />
        {/* <Container>  */}
        <React.Suspense
          fallback={
            <>
              <Spinner />
            </>
          }
        >
          <Routes>
            <Route path="/" element={<PricingPage />}     />
            <Route path="/:id/*" element={<PackagePage />} />

            <Route
              path="/:id/marketing-material"
              element={<MarketingMaterial />}
            />
            <Route
              path="/:id/property-detail"
              element={<PropertyDetailPage />}
            />

            <Route path="/summary/:id/*" element={<OrderSummaryContainer />} />
            <Route path="/:id/thank-you" element={<ThankYou />} />
          </Routes>
        </React.Suspense>
        {/* </Container> */}
      </>
    );
  }
}
const mapStateToProps = createStructuredSelector({});

export default withRouter(connect(mapStateToProps)(PackageContainer));
