"use client";
import { builder, Builder } from "@builder.io/react";
import BoundTitle from "../../../components/BoundComponents/BoundTitle";
import BoundLogo from "../../../components/BoundComponents/BoundLogo";
import BoundHeadshot from "../../../components/BoundComponents/BoundHeadshot";
//import BoundCta from "../../../components/BoundComponents/BoundCTA";
import BoundLeftBanner from "../../../components/BoundComponents/BoundLeftBanner";
import BoundVideo from "../../../components/BoundComponents/BoundVideo";
import { TextBlock } from "../../../components/TextBlock/TextBlock";
import { 
  borderUtilityInputs, spacingUtilityInputs, flexboxUtilityInputs, otherInputs, columnInputs, bindingInput,
  textUtilityInputs, colorUtilityInputs, backgroundUtilityInputs,
  defaultComponentBindingNames
} from "@listerassister/rl-design-library";
import { 
  LandingPageComponentConsts 
} from "@listerassister/rl-design-library";
import RowComponent from "../../../components/Layout/Row";
import ColumnComponent from "../../../components/Layout/Column";
import RegistrationForm from "../../../pages/Register/CompactRegistrationForm";

const componentNames = {
    row: 'BootstrapRow',
    column: 'BootstrapColumn',
    title: 'BoundTitle',
    registrationForm: 'RegistrationForm',
    headshot: 'BoundHeadshot',
    logo: 'BoundLogo',
    cta: 'BoundCTA',
    leftBanner: 'BoundLeftBanner',
    video: 'BoundVideo',
}

export function RegisterComponents(systemParameters: { [key: string]: string }) 
{
  builder.init(process.env.NEXT_PUBLIC_BUILDER_API_KEY!);
  let designServerUrl = process.env.NEXT_PUBLIC_DESIGN_SERVER_URL;

  Builder.registerComponent(TextBlock, {
    name: "TextBlock",
    inputs: [
      {
        name: "text",
        type: "longText",
      },
      ...textUtilityInputs,
      ...colorUtilityInputs,
      ...backgroundUtilityInputs,
      ...spacingUtilityInputs,
      ...otherInputs,
    ],
    image: `${designServerUrl}/icons/paragraph.svg`,
  });

  Builder.registerComponent(RowComponent, {
    name: componentNames.row,
    inputs: [
      ...borderUtilityInputs,
      ...spacingUtilityInputs,
      ...flexboxUtilityInputs,
      ...otherInputs
    ],
    canHaveChildren: true,
    defaultChildren: [
      {
        '@type': '@builder.io/sdk:Element',
        component : {
          name: 'TextBlock',
          options: {
            text: 'This is a bootstrap row component. Drop column controls here. Other controls work also. Remove this text block control or modify it as needed.',
            fontSize: 2,
            fontWeight: 'fw-bold',
            textAlignment: 'text-center',
            background: 'bg-black',
            color: 'text-white',
            padding: 3,
            margin: 3,
          }
        }
      }
    ],
    image: `${designServerUrl}/icons/grip-horizontal.svg`,
  });

  Builder.registerComponent(ColumnComponent, {
    name: componentNames.column,
    noWrap: true,
    inputs: [
      ...columnInputs,
      ...borderUtilityInputs,
      ...spacingUtilityInputs,
      ...otherInputs,
    ],
    canHaveChildren: true,
    defaultChildren: [
      {
        '@type': '@builder.io/sdk:Element',
        component : {
          name: 'TextBlock',
          options: {
            text: 'This is a bootstrap column component. Drop any controls here.  Remove this text block control or modify it as needed.',
            fontSize: 2,
            fontWeight: 'fw-bold',
            textAlignment: 'text-center',
            background: 'bg-black',
            color: 'text-white',
            padding: 3,
            margin: 3,
          }
        }
      }
    ],
    image: `${designServerUrl}/icons/grip-vertical.svg`,
  });

  Builder.registerComponent(BoundTitle, {
    name: componentNames.title,
    inputs: [
      {
        name: "text",
        type: "string",
        helperText: systemParameters[LandingPageComponentConsts.title.description] || "The title text to display",
        defaultValue: systemParameters[LandingPageComponentConsts.title.default_value] || "This is the title"
      },
      ...otherInputs,
      {
        ...bindingInput,
        defaultValue: defaultComponentBindingNames.title
      }
    ],
    image: `${designServerUrl}/icons/type-h1.svg`,
  });

  // Builder.registerComponent(BoundCta, {
  //   name: componentNames.cta,
  //   inputs: [
  //     {
  //       name: "text",
  //       type: "longText",
  //       helperText: systemParameters[LandingPageComponentConsts.cta.description] || "The call-to-action text to display",
  //       defaultValue: systemParameters[LandingPageComponentConsts.cta.default_value] || "This is the call-to-action"
  //     },
  //     ...otherInputs,
  //     {
  //       ...bindingInput,
  //       defaultValue: defaultComponentBindingNames.cta
  //     }
  //   ],
  //   image: `${designServerUrl}/icons/card-text.svg`,
  // });

  Builder.registerComponent(BoundLogo, {
    name: componentNames.logo,
    inputs: [
      ...otherInputs,
      {
        ...bindingInput,
        defaultValue: defaultComponentBindingNames.logo
      }
    ],
    image: `${designServerUrl}/icons/building.svg`,
  });

  Builder.registerComponent(BoundHeadshot, {
    name: componentNames.headshot,
    inputs: [
      ...otherInputs,
      {
        ...bindingInput,
        defaultValue: defaultComponentBindingNames.headshot
      }
    ],
    image: `${designServerUrl}/icons/person.svg`,
  });

  Builder.registerComponent(BoundLeftBanner, {
    name: componentNames.leftBanner,
    inputs: [
      {
        name: "image",
        friendlyName: "Image URL",
        type: "string",
        helperText: systemParameters[LandingPageComponentConsts.leftBanner.description] || "The image URL to display",
        defaultValue: systemParameters[LandingPageComponentConsts.leftBanner.default_value] || ""
      },
      ...otherInputs,
      {
        ...bindingInput,
        defaultValue: defaultComponentBindingNames.leftBanner
      }
    ],
    canHaveChildren: true,
    defaultChildren: [
      {
        '@type': '@builder.io/sdk:Element',
        component : {
          name: 'TextBlock',
          options: {
            text: 'This is the right side of the left banner area. Drop any controls here. Remove this text block control or modify it as needed.',
            fontSize: 2,
            fontWeight: 'fw-bold',
            textAlignment: 'text-center',
            background: 'bg-black',
            color: 'text-white',
            padding: 3,
            margin: 3,
          }
        }
      }
    ],
    image: `${designServerUrl}/icons/layout-sidebar.svg`,
  });

  Builder.registerComponent(BoundVideo, {
    name: componentNames.video,
    inputs: [
      {
        name: "video",
        friendlyName: "Video URL",
        type: "string",
        helperText: systemParameters[LandingPageComponentConsts.video.description] || "The video URL to display",
        defaultValue: systemParameters[LandingPageComponentConsts.video.default_value] || ""
      },
      ...otherInputs,
      {
        ...bindingInput,
        defaultValue: defaultComponentBindingNames.video
      }
    ],
    image: `${designServerUrl}/icons/camera-video.svg`,
  });

  Builder.registerComponent(RegistrationForm, {
    name: componentNames.registrationForm,
    inputs: [],
    image: `${designServerUrl}/icons/clipboard-check.svg`,
  });
}
