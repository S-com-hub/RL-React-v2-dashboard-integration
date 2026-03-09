"use client";
import React from "react";
import type { PropsWithChildren } from "react";
import { Builder, BuilderBlocks, BuilderElement, withChildren } from "@builder.io/react";
import { Row } from "react-bootstrap";

interface RowComponentProps extends PropsWithChildren {
    borderColor?: string;
    borderWidth?: number;
    border?: boolean;
    padding?: number;
    margin?: number;
    flexbox?: boolean;
    justifyContent?: string;
    alignContent?: string;
    other?: string;
}

const RowComponent: React.FunctionComponent<RowComponentProps> = (
    props
) => {

  let classNames = '';
  if(props.flexbox) {
    classNames += 'd-flex ';
    if(props.justifyContent) {
      classNames += props.justifyContent + ' ';
    }
    if(props.alignContent) {
      classNames += props.alignContent + ' ';
    }
  }
  if(props.border) {
    classNames += `border border-${props.borderColor} border-${props.borderWidth} `;
  }
  if(props.padding || props.padding === 0) {
    classNames += `p-${props.padding} `;
  }
  if(props.margin || props.margin === 0) {
    classNames += `m-${props.margin} `;
  }
  if(props.other) {
    classNames += `${props.other} `;
  }
  classNames = classNames.trim();
  return (
      <Row className={`${classNames}`}>
        {props?.children}
      </Row>
  );
};
export default withChildren(RowComponent);
