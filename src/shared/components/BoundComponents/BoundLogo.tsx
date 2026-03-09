"use client";
import React from 'react';
import BoundComponentProps from "./BoundComponentProps";
import { defaultComponentBindingNames } from '@listerassister/rl-design-library';
import { Figure } from 'react-bootstrap';
import { invImageURL } from '../../../utils/TextFormat';

interface BoundLogoProps extends BoundComponentProps {
  other?: string;
  binding?: string;
  builderState?: any;
  builderBlock?: any;
}

const BoundLogo: React.FC<BoundLogoProps> = (
    props
) => {
  const componentBindings = props.builderState?.state?.componentBindings || {};
  const bindingName = props.binding || defaultComponentBindingNames.logo;
  const templateBindings = props.builderState?.state?.templateBindings || {};
  const imageUrl = templateBindings?.brokerage_logo || "";
  const visible : boolean = componentBindings[bindingName]?.props?.visible || true;
  return (
    <>
      { visible && <Figure>
        <Figure.Image
            className="avatar__image"
            src={invImageURL(imageUrl)}
            />
        </Figure>
      }
    </>
  );
};

export default BoundLogo;
