import { Button, Popover, Typography } from "@mui/material";
import * as React from "react";
import { Col, Row } from "react-bootstrap";
import { InfoCircle, X } from "react-bootstrap-icons";
import CustomButton from "../Button/CustomButton";
import Title from "../Title/Title";

interface PopOverProps {
  id?: any;
  children?: React.ReactNode;
  title?: string;
  description?: string;
}

const popStyle = {};

const PopOver: React.FunctionComponent<PopOverProps> = ({
  id,
  children,
  title,
  description,
}) => {
  const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(
    null
  );

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  id = open ? "simple-popover" : undefined;

  return (
    <div className="rl-popover">
      <span onClick={handleClick}>
        <InfoCircle />
      </span>

      <Popover
        style={popStyle}
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
      >
        <div className="rl-popover-text">
          <Row>
            <Col>
              <div className="rl-popover-title">
                <span>{title}</span>
                <X onClick={handleClose} />
              </div>
            </Col>
          </Row>
          <Row>
            <Col style={{ width: 50 }} >
              <span className="description-text">
                {description}</span>
            </Col>
          </Row>


          <p className="mt-5 text-center ">{children}</p>
        </div>
      </Popover >
    </div >
  );
};

export default PopOver;
