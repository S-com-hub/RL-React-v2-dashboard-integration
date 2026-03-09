"use client";
import * as React from 'react';
import { TextBlock } from "../TextBlock/TextBlock";
import type BoundComponentProps from "./BoundComponentProps";
import { defaultComponentBindingNames } from '@listerassister/rl-design-library';

interface BoundCtaProps extends BoundComponentProps {
  text?: string;
  other?: string;
  binding?: string;
  builderState?: any;
  builderBlock?: any;
}

const BoundCta: React.FC<BoundCtaProps> = (
    props
) => {
  const componentBindings = props.builderState?.state?.componentBindings || {};
  const templateBindings = props.builderState?.state?.templateBindings || {};
  const bindingName = props.binding || defaultComponentBindingNames.title;
  const binding = componentBindings[bindingName] || {};
  const displayText = binding.value || props.text || "This is the title";
  return (
    <TextBlock other={props.other} text={displayText}/>
  );
};

export default BoundCta;
