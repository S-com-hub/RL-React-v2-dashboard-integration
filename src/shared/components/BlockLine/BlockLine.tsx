import * as React from "react";

interface BlockLineProps {
    name: string;
    value: any;
    tooltip?: string;
}

export const BlockLine: React.FunctionComponent<BlockLineProps> = ({ name, value, tooltip }) => {
    return (
        <div className="row rl-block-line">
            <div className="col-4">
                <span className="rl-attribute-name" title={tooltip}>{name}: </span>
            </div>
            <div className="col-8">
                <span className="rl-attribute-value">{value}</span>
            </div>
        </div>
    );
};

export default BlockLine;
