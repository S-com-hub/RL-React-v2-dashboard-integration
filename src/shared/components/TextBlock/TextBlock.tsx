"use client";
import * as React from "react";

interface TextBlockProps {
  text?: string;
  other?: string;
  padding? : number;
  margin? : number;
  textAlignment?: string;
  textColor?: string;
  textOpacity?: number;
  backgroundColor?: string;
  fontSize?: number;
  fontWeight?: string;
  italic?: boolean;
  monospace?: boolean;
  lineHeight?: string;
  textDecoration?: string;
}

export const TextBlock: React.FunctionComponent<TextBlockProps> = ({
  text,
  padding,
  margin,
  textAlignment,
  textColor,
  textOpacity,
  backgroundColor,
  fontSize,
  fontWeight,
  lineHeight,
  italic,
  monospace,
  textDecoration,
  other,
}) => {
  let classNames = '';
  if(other) {
    classNames += `${other} `;
  }
  if(padding || padding === 0) {
    classNames += `p-${padding} `;
  }
  if(margin || margin === 0) {
    classNames += `m-${margin} `;
  }
  if(textAlignment) {
    classNames += `${textAlignment} `;
  }
  if(textColor) {
    classNames += `${textColor} `;
  }
  if(textOpacity) {
    classNames += `${textOpacity} `;
  }
  if(backgroundColor) {
    classNames += `${backgroundColor} `;
  }
  if(fontSize || fontSize === 0) {
    classNames += `fs-${fontSize} `;
  } 
  if(fontWeight) {
    classNames += `${fontWeight} `;
  }
  if(italic) {
    classNames += `fst-italic `;
  }
  if(monospace) {
    classNames += `font-monospace `;
  }
  if(lineHeight) {
    classNames += `${lineHeight} `;
  }
  if(textDecoration) {
    classNames += `${textDecoration} `;
  }
  return (
    <div className={classNames.trim()}>
      {text}
    </div>
  );
};

// export default TextBlock;
