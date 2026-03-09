"use client";
import * as React from 'react';
import { type PropsWithChildren } from 'react';
import { Row, Col, Image } from 'react-bootstrap';
import type BoundComponentProps from "./BoundComponentProps";
import { defaultComponentBindingNames } from '@listerassister/rl-design-library';
import { Builder, BuilderBlocks, type BuilderElement, withChildren } from "@builder.io/react";

interface BoundLeftBannerProps extends BoundComponentProps, PropsWithChildren {
  image?: string;
  other?: string;
  binding?: string;
  builderState?: any;
  builderBlock?: any;
  children?: React.ReactNode;
}

const BoundLeftBanner: React.FC<BoundLeftBannerProps> = (
    props
) => {
  const bindings = props.builderState?.state?.bindings || {};
  const bindingName = props.binding || defaultComponentBindingNames.leftBanner;
  const binding = bindings[bindingName] || {};
  const imageUrl = binding.value || props.image || "";
  return (
    <Row className={`${props.other}`}>
        <Col className="col-4">
            <Image
                src={imageUrl}
                fluid
                className="left-banner"
            />
        </Col>
        <Col className="col-8">
            {props.children}
        </Col>
    </Row>
  );
};

export default withChildren(BoundLeftBanner);
