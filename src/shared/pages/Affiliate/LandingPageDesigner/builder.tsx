import { ComponentProps } from "react";
import { BuilderComponent, useIsPreviewing } from "@builder.io/react";
import { BuilderContent, builder } from "@builder.io/sdk";
import LandingPageErrorPage from "./LandingPageErrorPage";
// import { RegisterComponents } from "@listerassister/rl-design-library"
import { RegisterComponents } from "./builder-registry";

type BuilderPageProps = ComponentProps<typeof BuilderComponent>;

async function initializeBuilderIO() {
  builder.init(process.env.REACT_APP_BUILDER_IO_PUBLIC_API_KEY!);
  const systemParameters = {};
  RegisterComponents(systemParameters);
}
initializeBuilderIO();

export function RenderBuilderContent({ content, model, data }: BuilderPageProps) {
  // Call the useIsPreviewing hook to determine if
  // the page is being previewed in Builder
  const isPreviewing = useIsPreviewing();
  // If "content" has a value or the page is being previewed in Builder,
  // render the BuilderComponent with the specified content and model props.
  if (content || isPreviewing) {
    return <BuilderComponent content={content} model={model} data={data} />;
  }
  // If the "content" is falsy and the page is
  // not being previewed in Builder, render the
  // DefaultErrorPage with a 404.
  return <LandingPageErrorPage statusCode={404} />;
}
