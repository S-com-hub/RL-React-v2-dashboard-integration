import React from "react";
import { OverlayTrigger, Popover } from "react-bootstrap";
import { InfoCircle } from "react-bootstrap-icons";
interface PopOverProps {
  id?: any;
  children?: React.ReactNode;
}

const PopOver: React.FunctionComponent<PopOverProps> = ({ id, children }) => {
  const popover = (
    <Popover id={id}>
      {/* <Popover.Header as="h3">Popover right</Popover.Header> */}
      <Popover.Body>
        <div className="rl-popover-text"><p>{children}</p></div>
      </Popover.Body>
    </Popover>
  );
  return (
    <>
      <OverlayTrigger trigger="click" placement="right" overlay={popover}>
        <InfoCircle />
      </OverlayTrigger>
    </>
  );
};

export default PopOver;
