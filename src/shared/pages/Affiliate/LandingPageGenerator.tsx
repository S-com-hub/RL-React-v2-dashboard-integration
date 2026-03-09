import React, { Dispatch } from "react";
import { useSelector, useDispatch } from "react-redux";
import RegistrationForm from "../Register/RegistrationForm";
import { TemplateBindingModel } from "../../model/TemplateBindingModel";
import { LandingPageBindingModel } from "../../model/LandingPageBindingModel";
import Title from "../../components/Title/Title";
import { ButtonGroup, Col, Container, Row, Image } from "react-bootstrap";
import { ArrowLeft, PersonFill } from "react-bootstrap-icons";
import {
  getTemplateBindings,
} from "../../../redux/affiliate/affiliate.actions";
import { selectTemplateBindings } from "../../../redux/affiliate/affiliate.selectors";
import { selectComponentBindings } from "../../../redux/affiliate/affiliate.selectors";
import GenericLandingPage from "./LandingPages/GenericLandingPage";
import GenericLandingPage2 from "./LandingPages/GenericLandingPage2";
import BuilderIOLandingPage from "./LandingPages/BuilderIOLandingPage";
import { G } from "@react-pdf/renderer";
import { LandingPageComponentBindingModel } from "../../model/LandingPageComponentBindingModel";
import { useParams } from "react-router-dom";
import { useAffiliateBinding } from "./LandingPages/LandingPageHooks";
import { LandingPageSource } from "../../../enums/landing-page-source.enum";

interface LandingPageGeneratorProps {
  affiliateId: number;
  affiliateName: string;
  templateBindings?: TemplateBindingModel;
}

const LandingPageGenerator: React.FunctionComponent<LandingPageGeneratorProps> = ({
  affiliateId,
  affiliateName,
  templateBindings,
}) => {
    useAffiliateBinding(affiliateId);

    const landingPageBinding: LandingPageBindingModel = useSelector(
        (state: any) => state.affiliate.landingPageBinding
    );

      
    return (  
      <>
        {landingPageBinding && landingPageBinding.landing_page.source_type === LandingPageSource.stock && landingPageBinding.landing_page.name === 'generic' && <GenericLandingPage 
          affiliateId={affiliateId}
          affiliateName={affiliateName}
          templateBindings={templateBindings}
          />}
        {landingPageBinding && landingPageBinding.landing_page.source_type === LandingPageSource.stock && landingPageBinding.landing_page.name === 'generic2' && <GenericLandingPage2 
          affiliateId={affiliateId}
          affiliateName={affiliateName}
          templateBindings={templateBindings}
          />}
        {landingPageBinding && landingPageBinding.landing_page.source_type === LandingPageSource.builderio && <BuilderIOLandingPage 
          affiliateId={affiliateId}
          affiliateName={affiliateName}
          templateBindings={templateBindings}
          />}
    </>    
  );
}

export default LandingPageGenerator;
