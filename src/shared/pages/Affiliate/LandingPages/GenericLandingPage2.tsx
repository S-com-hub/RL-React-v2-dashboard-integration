import React, { Dispatch } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import RegistrationForm from "../../Register/RegistrationForm";
import { LandingPageBindingModel } from "../../../model/LandingPageBindingModel";
import { TemplateBindingModel } from "../../../model/TemplateBindingModel";
import Title from "../../../components/Title/Title";
import CustomButton from "../../../components/Button/CustomButton";
import { ButtonGroup, Col, Container, Row, Image, Figure } from "react-bootstrap";
import { ArrowLeft, PersonFill } from "react-bootstrap-icons";
import { LandingPageComponentBindingModel } from "../../../model/LandingPageComponentBindingModel";
import { invImageURL } from "../../../../utils/TextFormat";
import { Player, ControlBar, BigPlayButton } from "video-react";
import { useAffiliateBinding, useDefaultBinding } from "./LandingPageHooks";

interface GenericLandingPage2Props {
  affiliateId?: number;
  affiliateName?: string;
  templateBindings?: TemplateBindingModel;
}

const GenericLandingPage2: React.FunctionComponent<GenericLandingPage2Props> = ({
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
        <Container fluid className="landing_page">
            <Row className="landing_page__head">
                <Col md={3} lg={2} className="avatar__image-box">
                    { componentBindingDictionary['headshot']?.props?.visible && templateBindings.headshot &&
                        <Figure>
                            <Figure.Image
                            className="avatar__image"
                            src={invImageURL(templateBindings.headshot)}
                            />
                        </Figure>
                    }
                </Col>
                <Col md={3} lg={2} className="avatar__text-box avatar_logo rl-logo-content">
                    { componentBindingDictionary['logo']?.props?.visible && templateBindings.brokerage_logo &&
                        <Figure>
                            <Figure.Image src={invImageURL(templateBindings.brokerage_logo)} />
                        </Figure>
                    }
                </Col>
                <Col md={6} lg={8} className="auth-form">
                    { componentBindingDictionary['title']?.props?.visible &&
                        <Title className="home-subtitle">
                        { componentBindingDictionary['title']?.value }
                        </Title>
                    }
                </Col>
            </Row>
            <Row className="landing_page__leftbg rl_register_block">
                <Col md={6} className="auth-form">
                    { componentBindingDictionary['video']?.props?.visible && 
                        <Player autoPlay={true} src={ componentBindingDictionary['video']?.value }>
                            <BigPlayButton position="center" />
                            <ControlBar autoHide={false} className="my-class rl-video-tool" />
                        </Player>
                    }
                </Col>
                <Col md={6} className="auth-form">
                    <RegistrationForm 
                        affiliateId={affiliateId}
                        affiliateName={affiliateName}  
                    />
                </Col>
            </Row>
        </Container>
      </>
    )
}

export default GenericLandingPage2;
