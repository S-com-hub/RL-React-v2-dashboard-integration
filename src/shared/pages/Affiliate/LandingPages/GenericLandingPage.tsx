import React, { Dispatch } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import CompactRegistrationForm from "../../Register/CompactRegistrationForm";
import { LandingPageBindingModel } from "../../../model/LandingPageBindingModel";
import { TemplateBindingModel } from "../../../model/TemplateBindingModel";
import Title from "../../../components/Title/Title";
import { TextBlock, TextBlock2 } from "@listerassister/rl-design-library";
//import { TextBlock2 } from "../../../components/TextBlock/TextBlock2";
import CustomButton from "../../../components/Button/CustomButton";
import { ButtonGroup, Col, Container, Row, Image } from "react-bootstrap";
import { ArrowLeft, PersonFill } from "react-bootstrap-icons";
import { LandingPageComponentBindingModel } from "../../../model/LandingPageComponentBindingModel";
import { useAffiliateBinding, useDefaultBinding } from "./LandingPageHooks";

interface GenericLandingPageProps {
  affiliateId?: number;
  affiliateName?: string;
  templateBindings?: TemplateBindingModel;
}

const GenericLandingPage: React.FunctionComponent<GenericLandingPageProps> = ({
  affiliateId,
  affiliateName,
  templateBindings,
}) => {
    const landingPageBinding: LandingPageBindingModel = useSelector(
        (state: any) => state.affiliate.landingPageBinding
    );

    const { id } = useParams<{ id: string }>();

    const componentBindingDictionary =  affiliateId ? useAffiliateBinding(affiliateId) : useDefaultBinding(Number(id));

    return ( componentBindingDictionary && 
      <>
        <Container fluid>
          <Row className="landing_page__leftbg rl_register_block">
            { componentBindingDictionary['left-banner']?.props?.visible &&
            <Col md={4} className="d-none d-md-block">
              <Image
                src={componentBindingDictionary['left-banner']?.value}
                fluid
                className="left-banner"
              />
            </Col>}
            <Col md={8} className="my-md-auto auth-form">
                <Container fluid>
                  <Row>
                  { componentBindingDictionary['title']?.props?.visible &&
                    <Col>
                      <Title className="home-subtitle">
                        { componentBindingDictionary['title']?.value }
                      </Title>
                    </Col>}
                  </Row>
                  <Row>
                    { componentBindingDictionary['cta']?.props?.visible &&
                    <Col>
                      <p className="fs-3 text-align-start mb-6">
                        { componentBindingDictionary['cta']?.value }
                      </p>
                    </Col>}
                  </Row>
                  <Row>
                    <Col>
                      <CompactRegistrationForm
                        affiliateId={affiliateId}
                        affiliateName={affiliateName}  
                      />
                    </Col>
                  </Row>
                </Container>
            </Col>
          </Row>
        </Container>
      </>
    )
}

export default GenericLandingPage;
