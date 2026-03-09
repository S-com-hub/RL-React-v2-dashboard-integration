import React, { Dispatch } from "react";
import { useSelector, useDispatch } from "react-redux";
import { TemplateBindingModel } from "../../model/TemplateBindingModel";
import { LandingPageBindingModel } from "../../model/LandingPageBindingModel";
import { LandingPageComponentBindingModel } from "../../model/LandingPageComponentBindingModel";
import {
  getTemplateBindings,
  getLandingPage
} from "../../../redux/affiliate/affiliate.actions";
import { 
  selectTemplateBindings,
  selectLandingPageBinding
} from "../../../redux/affiliate/affiliate.selectors";
import { selectComponentBindings } from "../../../redux/affiliate/affiliate.selectors";
import { LandingPageModel } from "../../model/LandingPageModel";
import LandingPageGenerator from "./LandingPageGenerator";

interface BaseLandingPageContainerProps {
  affiliateId: number;
  affiliateName: string;
}

const BaseLandingPageContainer: React.FunctionComponent<BaseLandingPageContainerProps> = ({
  affiliateId,
  affiliateName,
}) => {
  const dispatch: Dispatch<any> = useDispatch();
  const [pageDataLoaded, setPageDataLoaded] = React.useState<boolean>(false);
  const [componentBindingDictionary, setComponentBindingDictionary] = React.useState<{ [key: string]: LandingPageComponentBindingModel }>({});
  const defaultComponentProps = {
      visible: true,
  };

  const initLandingPage = (getTemplateBindingsFn,getLandingPageFn) => {
    getLandingPageFn();
    getTemplateBindingsFn();
    setPageDataLoaded(true);
  }

  const templateBindings: TemplateBindingModel = useSelector(selectTemplateBindings);

  React.useEffect(() => {
      if (affiliateId) {
          initLandingPage(
            () => { dispatch(getTemplateBindings(Number(affiliateId))) },
            () => { dispatch(getLandingPage(Number(affiliateId))) }
          );
      }
  }, [affiliateId, dispatch]);

    return ( pageDataLoaded && templateBindings &&
      <LandingPageGenerator
        affiliateId={affiliateId}
        affiliateName={affiliateName}
        templateBindings={templateBindings}
      />
    )
}

export default BaseLandingPageContainer;
