import * as React from "react";
import { Route, Routes, useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import AffiliateService from "../../../api/affiliate.service";
import { LandingPageComponentBindingModel } from "../../model/LandingPageComponentBindingModel";
import { LandingPageModel } from "../../model/LandingPageModel";
import {
  getDefaultLandingPageBinding,
} from "../../../redux/affiliate/affiliate.actions";
import { Dispatch } from "redux";
import { LandingPageBindingModel } from "../../model/LandingPageBindingModel";

const LandingPagePreview = React.lazy(() => import("./LandingPageDesigner/LandingPagePreview"));
const LandingPageList = React.lazy(() => import("./LandingPageDesigner/LandingPageList"));
const GenericLandingPage = React.lazy(
  () => import("./LandingPages/GenericLandingPage")
);

const GenericLandingPage2 = React.lazy(
  () => import("./LandingPages/GenericLandingPage2")
);

interface LandingPageContainerProps {}

interface LandingPageContainerState {}

const LandingPageContainer: React.FunctionComponent<LandingPageContainerProps> = (props) => {
  const dispatch: Dispatch<any> = useDispatch();
  function getDefaultTemplateBindings() {
    return {
      link: null,
      creation_date: null,
      name: null,
      email: null,
      phone: null,
      referral_count: null,
      order_count: null,
      market_name: null,
      headshot: null,
      brokerage_logo: null,
      brokerage_name: null
    };
  }
  const defaultComponentProps = {
      visible: true,
  };

  async function getDefaultComponentBindings(name: string) {
    const landingPageBinding = await AffiliateService.getDefaultLandingPageBinding(name);
    const bindingDictionary: { [key: string]: LandingPageComponentBindingModel } = {};
    landingPageBinding.component_bindings.forEach((binding) => {
        binding.value = binding.value ?? '';
        binding.props = Object.assign({}, defaultComponentProps, binding.props || {});
        bindingDictionary[binding.component.name] = binding;
    });
    return bindingDictionary;
  }

  return (
    <Routes>
      <Route path="/generic" element={<GenericLandingPage templateBindings={getDefaultTemplateBindings()} />} />
      <Route path="/generic2" element={<GenericLandingPage2 templateBindings={getDefaultTemplateBindings()} />} />
      <Route path="/:id/preview" element={<LandingPagePreview templateBindings={getDefaultTemplateBindings()}/>} />
    </Routes>
  );
}

export default LandingPageContainer;
