import * as React from "react";
import { connect } from "react-redux";
import { Routes, Route, useParams } from "react-router-dom";
import { createStructuredSelector } from "reselect";
import { withRouter } from "../../hoc/withRouter/withRouter";
import { selectAffiliatesList } from "../../redux/affiliate/affiliate.selectors";
import { AffiliateModel } from "../models/AffiliateModel";
import AffiliateList from "../pages/ManageAffiliates/AffiliateList";
import AffiliateReferralList from "../pages/ManageAffiliates/AffiliateReferralList";
import AffiliateTransactionList from "../pages/ManageAffiliates/AffiliateTransactionList";

const AffiliateForm = React.lazy(
  () => import("../pages/ManageAffiliates/AffiliateForm")
);

const GenericLandingPage = React.lazy(
  () => import("../../shared/pages/Affiliate/LandingPages/GenericLandingPage")
);

const LandingPageEditor = React.lazy(
  () => import("../../client/pages/LandingPageEditor/LandingPageEditor")
) 

interface ManageAffiliateContainerProps {
  affiliateList: AffiliateModel[]
}

interface ManageAffiliateContainerState {
  titles: string[];
}

class ManageAffiliateContainer extends React.Component<
  ManageAffiliateContainerProps,
  ManageAffiliateContainerState
> {
  state = {
    titles: ["Affiliate"],
  };
  render() {
    return (
      <Routes>
        <Route
          path="/affiliate/:id"
          element={<AffiliateForm />}
        />
        <Route
          path="/affiliate/:affiliateId/referrals"
          element={<AffiliateReferralList />}
        />
        <Route
          path="/affiliate/:affiliateId/transactions"
          element={<AffiliateTransactionList />}
        />
        <Route
          path="/*"
          element={
            <AffiliateList
              affiliateData={this.props.affiliateList}
            />
          }
        />
        <Route
          path="/create-affiliate/:id"
          element={
            <AffiliateForm />
          }
        />
        <Route path="/landing-page/:affiliateId" element={<LandingPageEditor currentUser={null} />} />
      </Routes>
    );
  }
}
const mapStateToProps = createStructuredSelector({
  affilateList: selectAffiliatesList,
});
export default withRouter(connect(mapStateToProps)(ManageAffiliateContainer));

