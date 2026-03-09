import React from "react";
import { Route, Routes } from "react-router-dom";
import { Container } from "react-bootstrap";

import { createStructuredSelector } from "reselect";
import { connect } from "react-redux";
import Header from "../../shared/components/Header/Header";
import Spinner from "../../shared/components/Spinner/Spinner";
import { withRouter } from "../../hoc/withRouter/withRouter";

const ProductWordPressPage = React.lazy(
  () => import("../pages/Product/ProductPage")
);

interface ProductContainerProps { }

interface ProductContainerState { }

class ProductContainerWordPress extends React.Component<
  ProductContainerProps,
  ProductContainerState
> {
  state = {};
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
              <Route path="/" element={<ProductWordPressPage />} />
            </Routes>
          </React.Suspense>
        </Container>
      </>
    );
  }
}
const mapStateToProps = createStructuredSelector({});

export default withRouter(connect(mapStateToProps)(ProductContainerWordPress));
