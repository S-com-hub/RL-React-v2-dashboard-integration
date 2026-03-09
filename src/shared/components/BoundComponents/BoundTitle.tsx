"use client";
import React from 'react';
import Title from "../Title/Title";
import BoundComponentProps from "./BoundComponentProps";
import { defaultComponentBindingNames } from '@listerassister/rl-design-library';

interface BoundTitleProps extends BoundComponentProps {
  text?: string;
  other?: string;
  binding?: string;
  builderState?: any;
  builderBlock?: any;
}

const BoundTitle: React.FC<BoundTitleProps> = (
    props
) => {
  const bindings = props.builderState?.state?.bindings || {};
  const bindingName = props.binding || defaultComponentBindingNames.title;
  const binding = bindings[bindingName] || {};
  const displayText = binding.value || props.text || "This is the title";
  return (
    <Title className={`home-subtitle ${props.other}`}>
        {displayText}
    </Title>
  );
};

export default BoundTitle;
