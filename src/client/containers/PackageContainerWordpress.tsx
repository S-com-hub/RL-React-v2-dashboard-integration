import React from "react";
import { Route, Routes } from "react-router-dom";
import { Container } from "react-bootstrap";

import { createStructuredSelector } from "reselect";
import { connect } from "react-redux";

import Spinner from "../../shared/components/Spinner/Spinner";
import { withRouter } from "../../hoc/withRouter/withRouter";

const PricingPageWordpress = React.lazy(
  () => import("../pages/Packages/Pricing/PricingWordpress")
);

interface PackageContainerProps {}

interface PackageContainerState {}

class PackageContainerWordPress extends React.Component<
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
        <Container fluid>
          <React.Suspense
            fallback={
              <>
                <span>Loading...</span>
                <Spinner />
              </>
            }
          >
            <Routes>
              <Route path="/" element={<PricingPageWordpress />} />
            </Routes>
          </React.Suspense>
        </Container>
      </>
    );
  }
}
const mapStateToProps = createStructuredSelector({});

export default withRouter(connect(mapStateToProps)(PackageContainerWordPress));
