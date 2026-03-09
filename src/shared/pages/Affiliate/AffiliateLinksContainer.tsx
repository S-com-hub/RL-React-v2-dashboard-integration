import * as React from "react";
import { connect } from "react-redux";
import { Routes, Route } from "react-router-dom";
import { createStructuredSelector } from "reselect";
import { withRouter } from "../../../hoc/withRouter/withRouter";
import { AffiliateLinkModel } from "../../model/AffiliateLinkModel";
import AffiliateService from "../../../api/affiliate.service";
import Affiliate from "../../../admin/pages/ManageAffiliates/AffiliateForm";
import BaseLandingPageContainer from "./BaseLandingPageContainer";
import Base from "antd/es/typography/Base";

interface AffiliateLinksContainerProps {
  affiliateList: AffiliateLinkModel[]
}

interface AffiliateLinksContainerState {
  titles: string[];
}

const AffiliateLinksContainer: React.FunctionComponent<
  AffiliateLinksContainerProps
> = (AffiliateLinksContainerProps) => {
const [affiliateLinks, setAffiliateLinks] = React.useState<any>([]);

React.useEffect(() => {
  AffiliateService.getAffiliateLinks().then((response) => {
    setAffiliateLinks(response);
  })
},[])

return (
    <Routes>
      {
        affiliateLinks.map((link) => (
          <Route
            key={link.affiliate_id}
            path={`/${link.affiliate_pathname}`}
            element={<BaseLandingPageContainer 
              affiliateId={link.affiliate_id}
              affiliateName={link.affiliate_name}
            />}
          />
        ))
      }
    </Routes>
  );
}
const mapStateToProps = createStructuredSelector({});

export default withRouter(connect(mapStateToProps)(AffiliateLinksContainer));
