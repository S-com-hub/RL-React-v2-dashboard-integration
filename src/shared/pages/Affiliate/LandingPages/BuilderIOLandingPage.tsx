import React, { Dispatch, useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { BuilderContent, BuilderComponent, useIsPreviewing } from "@builder.io/react";
import { builder } from "@builder.io/sdk";
import { LandingPageBindingModel } from "../../../model/LandingPageBindingModel";
import { TemplateBindingModel } from "../../../model/TemplateBindingModel";
import { ButtonGroup, Col, Container, Row, Image } from "react-bootstrap";
import { ArrowLeft, PersonFill } from "react-bootstrap-icons";
import { LandingPageComponentBindingModel } from "../../../model/LandingPageComponentBindingModel";
import { useAffiliateBinding, useDefaultBinding } from "./LandingPageHooks";
import { selectLandingPage, selectLandingPageBinding } from "../../../../redux/affiliate/affiliate.selectors";
import { RenderBuilderContent } from "../LandingPageDesigner/builder";
import {
  getLandingPage,
  getLandingPageById,
} from "../../../../redux/affiliate/affiliate.actions";
import { LandingPageModel } from "../../../model/LandingPageModel";

interface BuilderIOLandingPageProps {
  affiliateId?: number;
  affiliateName?: string;
  templateBindings?: TemplateBindingModel;
}

const BuilderIOLandingPage: React.FunctionComponent<BuilderIOLandingPageProps> = ({
  affiliateId,
  affiliateName,
  templateBindings,
}) => {
    const landingPageBinding: LandingPageBindingModel = useSelector(
        (state: any) => state.affiliate.landingPageBinding
    );

    const dispatch: Dispatch<any> = useDispatch();
    const builderModelName = "page";
    const [notFound, setNotFound] = useState<boolean>(true);
    const [content, setContent] = useState<BuilderContent<any>>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    useEffect(() => {
        dispatch(getLandingPage(Number(affiliateId)));
        setContent(null);
    }, [affiliateId]);

    const componentBindingDictionary =  useAffiliateBinding(affiliateId);

    builder.init(process.env.REACT_APP_BUILDER_IO_PUBLIC_API_KEY!);

    useEffect(() => {
        async function fetchContent(contentId) {
        if(!isLoading && !content) {
            setIsLoading(true);
            // console.log('Fetching content for ID:', contentId);
            const content0 = await builder
            .get(builderModelName, {
                entry: contentId
            }).promise().catch((error) => {
                console.error('Error fetching content:', error);
                setIsLoading(false);
            });
            setContent(content0);
            setNotFound(!content0);
            // console.log('Fetched content:', content0);
            setIsLoading(false);
        }
        }
        if(landingPageBinding){
            fetchContent(landingPageBinding.landing_page.content_id);
        }
    }, [landingPageBinding]);

    return ( componentBindingDictionary && 
        <div>
          <RenderBuilderContent key={landingPageBinding.landing_page.id} data={
            { 
                componentBindings: componentBindingDictionary,
                templateBindings: templateBindings
            }} content={content} model={builderModelName} />
        </div>
    );
};

export default BuilderIOLandingPage;    