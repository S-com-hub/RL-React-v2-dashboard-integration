import React, { Dispatch, useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { BuilderContent, BuilderComponent, useIsPreviewing } from "@builder.io/react";
import { builder } from "@builder.io/sdk";
import { RenderBuilderContent } from "./builder";
import { LandingPageModel } from "../../../model/LandingPageModel";
import { selectLandingPage } from "../../../../redux/affiliate/affiliate.selectors";
import {
  getLandingPage,
  getLandingPageById,
} from "../../../../redux/affiliate/affiliate.actions";
import { useParams } from "react-router-dom";
import { TemplateBindingModel } from "../../../model/TemplateBindingModel";
import { LandingPageComponentBindingModel } from "../../../model/LandingPageComponentBindingModel";

interface LandingPagePreviewProps {
  templateBindings?: TemplateBindingModel;
}

const LandingPagePreview: React.FunctionComponent<LandingPagePreviewProps> = ({
  templateBindings,
}) => {
  const dispatch: Dispatch<any> = useDispatch();
  const { id } = useParams<{ id: string }>();
  const builderModelName = "page";
  const isPreviewingInBuilder = useIsPreviewing();
  const [notFound, setNotFound] = useState<boolean>(true);
  const [content, setContent] = useState<BuilderContent<any>>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  useEffect(() => {
    dispatch(getLandingPageById(Number(id)));
    setContent(null);
  }, [id]);

  const selectedLandingPage: LandingPageModel = useSelector(selectLandingPage);

  // Builder Public API Key set in .env file
  builder.init(process.env.REACT_APP_BUILDER_IO_PUBLIC_API_KEY!);

  useEffect(() => {
    async function fetchContent(contentId) {
      if(!isLoading && !content && selectedLandingPage?.id == Number(id)) {
        setIsLoading(true);
        // console.log('Fetching content for ID:', contentId);
        const content0 = await builder
          .get(builderModelName, {
            entry: contentId
          }).promise().catch((error) => {
            console.error('Error fetching content:', error);
            setIsLoading(false);
          });
        if(content0) {
          console.log("Builder content for page:", selectedLandingPage?.name);
          console.log(content0);
        }
        setContent(content0);
        setNotFound(!content0);
        // console.log('Fetched content:', content0);
        setIsLoading(false);
      }
    }
    if(selectedLandingPage){
      fetchContent(selectedLandingPage.content_id);
    }
  }, [selectedLandingPage]);
    if (notFound && !isPreviewingInBuilder) {
      return null;
    }
    // console.log('rendering preview')
    // console.log('builderModelName:', builderModelName);
    // console.log('LandingPage:', selectedLandingPage);
    // console.log('Content: ', content);
    return (
        <div>
          <RenderBuilderContent key={selectedLandingPage?.id} content={content} model={builderModelName} />
        </div>
    );
}
export default LandingPagePreview;
