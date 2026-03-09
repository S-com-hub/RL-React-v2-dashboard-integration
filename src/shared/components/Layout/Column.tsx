"use client";
import React from "react";
import type { PropsWithChildren } from "react";
import { Builder, withChildren } from "@builder.io/react";
import { Col } from "react-bootstrap";

interface ColumnComponentProps extends PropsWithChildren {
    col?: number,
    colSm?: number,
    colMd?: number,
    colLg?: number,
    colXl?: number,
    borderColor?: string;
    borderWidth?: number;
    border?: boolean;
    padding?: number;
    margin?: number;
    other?: string;
    attributes?: any;
}

const ColumnComponent: React.FunctionComponent<ColumnComponentProps> = (
    props
) => {
  let classNames = '';
  if (props.col) {
    classNames += `col-${props.col} `;
  }
  if (props.colSm) {
    classNames += `col-sm-${props.colSm} `;
  }
  if (props.colMd) {
    classNames += `col-md-${props.colMd} `;
  }
  if (props.colLg) {
    classNames += `col-lg-${props.colLg} `;
  }
  if (props.colXl) {
    classNames += `col-xl-${props.colXl} `;
  }
  if (props.border) {
    classNames += `border border-${props.borderColor} border-${props.borderWidth} `;
  }
  if (props.padding || props.padding === 0) {
    classNames += `p-${props.padding} `;
  }
  if (props.margin || props.margin === 0) {
    classNames += `m-${props.margin} `;
  }
  if (props.other) {
    classNames += `${props.other} `;
  }
  classNames = classNames.trim();
  return (
      <Col builder-id={props?.attributes?.['builder-id']}
        className={`${classNames} ${props?.attributes?.className || ''}`} >
        {props?.children}
      </Col>
  );
};
export default withChildren(ColumnComponent);
