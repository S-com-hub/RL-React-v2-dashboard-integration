import * as React from "react";
import { Routes, Route } from "react-router-dom";
import { withRouter } from "../../hoc/withRouter/withRouter";
// redux
import { connect } from "react-redux";
import { createStructuredSelector } from "reselect";





const Advertisement = React.lazy(
  () => import("../pages/Advertisement/Advertisement")
);

const AdvertisementList = React.lazy(
  () => import("../pages/Advertisement/AdvertisementList")
);
// const AdvertisementList = React.lazy(
//   () => import("../../client/pages/Dashboard/ListComponent")
// );

interface AdvertisementContainerProps {}

interface AdvertisementContainerState {}

class AdvertisementContainer extends React.Component<
  AdvertisementContainerProps,
  AdvertisementContainerState
> {
  state = {};
  render() {
    return (
      <Routes>
        <Route path="/manage-advertisement/:id" element={<Advertisement />} />
        <Route path="/" element={<AdvertisementList />} />
      </Routes>
    );
  }
}

const mapStateToProps = createStructuredSelector({});

export default withRouter(connect(mapStateToProps)(AdvertisementContainer));
