import * as React from "react";
import { Row, Col } from "react-bootstrap";
import Title from "../Title/Title";
import CustomButton from "../Button/CustomButton";
import { Icon } from "react-bootstrap-icons";

export class HeroButton {
    onClick: () => void;
    isEnabled: () => boolean;
    icon: Icon;
    label: string;
    tooltip?: string;
    variant: string;

    constructor(onClick: () => void, isEnabled: () => boolean, icon?: Icon,label?: string, tooltip?: string, variant: string = 'primary') {
        this.onClick = onClick;
        this.isEnabled = isEnabled;
        this.icon = icon;
        this.label = label;
        this.tooltip = tooltip;
        this.variant = variant;
    }
}

export class HeroLine {
    name: string;
    value: any;
    tooltip?: string;
    buttons: HeroButton[];
    constructor(name: string, value: any, tooltip: string = '', buttons: HeroButton[] = []) {
        this.name = name;
        this.value = value;
        this.tooltip = tooltip;
        this.buttons = buttons;
    }
}

interface HeroBlockProps {
  title: string;
  lines?: HeroLine[];
  children?: React.ReactNode;
}
export const HeroBlock: React.FunctionComponent<HeroBlockProps> = ({ 
    title, 
    lines,
    children
}) => {
  return (
    <div className="rl-hero-block">
        <Title className="blueSubTitle">{title}</Title>
        <div className="container-fluid">
            {lines && lines.map((line, index) => (
            <div className="row" key={index}>
                <div className="col-4">
                    <span className="rl-attribute-name" title={line.tooltip}>{line.name}: </span>
                </div>
                <div className="col-6">
                    <span className="rl-attribute-value">{line.value}</span>
                </div>
                <div className="col-2 justify-content-end">
                    {line.buttons && line.buttons.map((button, btnIndex) => (
                        <CustomButton 
                            key={btnIndex} 
                            className="m-0 p-0 px-1 mx-1"
                            onClick={button.onClick} 
                            disabled={!button.isEnabled()}
                            title={button.tooltip}
                            variant={button.variant}
                            size="sm"
                        >
                            { button.icon && <button.icon className="m-0 p-0" />}{ button.label && <span className="ms-1">{button.label}</span> }
                        </CustomButton>
                    ))}
                </div>
            </div>
            ))}
            {children}
        </div>
    </div>
  );
};

export default HeroBlock;
