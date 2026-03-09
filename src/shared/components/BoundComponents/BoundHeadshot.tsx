"use client";
import * as React from 'react';
import { TextBlock } from "../TextBlock/TextBlock";
import type BoundComponentProps from "./BoundComponentProps";
import { defaultComponentBindingNames } from '@listerassister/rl-design-library';
import { Figure } from 'react-bootstrap';
import { invImageURL } from '../../../utils/TextFormat';

interface BoundHeadshotProps extends BoundComponentProps {
  other?: string;
  binding?: string;
  builderState?: any;
  builderBlock?: any;
}

const BoundHeadshot: React.FC<BoundHeadshotProps> = (
    props
) => {
  const componentBindings = props.builderState?.state?.componentBindings || {};
  const bindingName = props.binding || defaultComponentBindingNames.headshot;
  const templateBindings = props.builderState?.state?.templateBindings || {};
  const imageUrl = templateBindings?.headshot || "";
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

export default BoundHeadshot;
