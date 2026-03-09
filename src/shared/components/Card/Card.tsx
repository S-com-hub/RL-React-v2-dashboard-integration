import * as React from "react";
import { Carousel, Row } from "react-bootstrap";
import { PencilFill, Plus } from "react-bootstrap-icons";
import Card from "react-bootstrap/Card";
import CustomButton from "../Button/CustomButton";

interface CardComponentProps {
  title?: string;
  description?: string;
  image?: any;
  type?: string;
  children?: React.ReactNode;
  onClick?: any;
  AddonData?: any;
  onEdit?: any;
  disableEdit?: boolean;
}

const CardComponent: React.FunctionComponent<CardComponentProps> = ({
  title,
  description,
  image,
  type,
  children,
  onClick,
  AddonData,
  onEdit,
  disableEdit = false,
}) => {
  return (
    <Card>


      <Card.Img variant="top" src={image && image} />
      <Card.Body>
        <Row>
          <Card.Title>
            {title && title}{" "}
            {type === "most-popular" && !disableEdit ? <span className="rl-slider-icon">
              <PencilFill onClick={onEdit} /></span> : null}
          </Card.Title>
        </Row>
      </Card.Body>
      {type === "most-popular" ? (
        <>
          <Carousel className="mb-3">
            {AddonData.product_photos &&
              AddonData.product_photos.map((image, index) => {
                return (
                  <Carousel.Item key={index}>
                    <img
                      className="overlay-dark d-block w-100"
                      src={image.image_url}
                      alt={AddonData.name}
                    />
                  </Carousel.Item>
                );
              })}
          </Carousel>
          <Card.Title>{AddonData.name}</Card.Title>
        </>
      ) : null}
      {type === "upload" ? (
        <div>
          <CustomButton icon={<Plus />}> Upload Images</CustomButton>
        </div>
      ) : null}
      {children}
    </Card>
  );
};

export default CardComponent;
