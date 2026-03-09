import React from "react";
import { Col, Figure, Row } from "react-bootstrap";

interface AvatarProps {
  image: string;
  logo?: string;
  name: string;
  org?: any;

}

const Avatar: React.FunctionComponent<AvatarProps> = ({
  image,
  logo,
  name,
  org,
}) => {
  return (
    <Row className="avatar">
      <Col xs={12} className="avatar__image-box">
        <Figure>
          <Figure.Image className="avatar__image" alt={name} src={image} />
        </Figure>
      </Col>
    </Row>
  );
};

export default Avatar;
