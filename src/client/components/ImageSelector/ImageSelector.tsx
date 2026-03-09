import React, {useEffect, useState} from "react";
import PropTypes from "prop-types";
import { Box, Typography } from "@mui/material";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
  rectSortingStrategy
} from "@dnd-kit/sortable";
import SortableItem from "./SortableItem";
import {Col, Row} from "react-bootstrap";
//import "./ImageGrid.css"; // Optional: Add custom styles here

const ImageGrid = ({ selectedImages, restImages, maxSelectable = null, updateImages }) => {
  const [selected, setSelected] = useState<any[]>(selectedImages);
  const [rest, setRest] = useState(restImages);

  useEffect(()=> {
    let filtered = restImages.filter((img) => !selected.includes(img));
    setRest(filtered);
    updateImages(selected);
  }, [selected])

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor)
  );

  const handleSelectImage = (imageUrl) => {
    if (maxSelectable !== null && selected.length >= maxSelectable) {
      alert(`You can only select up to ${maxSelectable} images.`);
      return;
    }

    setSelected((prev) => [...prev, imageUrl]);
    setRest((prev) => prev.filter((img) => img !== imageUrl));
  };

  const handleDeselectImage = (imageUrl) => {
    setRest((prev) => [...prev, imageUrl]);
    setSelected((prev) => prev.filter((img) => img !== imageUrl));
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      setSelected((items) => {
        const oldIndex = items.findIndex((item) => item === active.id);
        const newIndex = items.findIndex((item) => item === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <Box className="image-grid-container">
        <Box className="grid-section">
          <Typography variant="h6">Selected Images
            ({selected.length}{maxSelectable ? "/" + maxSelectable : ""})</Typography>

          <table className={'text-center w-100'}>
            <th className={'w-25'}>Main</th>
            <th className={'w-25'}>Left</th>
            <th className={'w-25'}>Center</th>
            <th className={'w-25'}>Right</th>
          </table>

          <SortableContext items={selected} strategy={rectSortingStrategy}>
            <Box className="image-grid">
              <Row>
                {selected.map((image) => (
                  <Col md={3}>
                    <SortableItem
                      key={image}
                      id={image}
                      image={image}
                      onClick={() => handleDeselectImage(image)}
                    />
                  </Col>
                ))}
              </Row>
            </Box>
          </SortableContext>
        </Box>


        <Box className="grid-section">
          <Typography variant="h6">Available Images ({rest.length})</Typography>
          <Box className="image-grid">
            <Row>
              {rest.map((image) => (
                <Col md={3}>
                <Box
                    key={image}
                    className="image-grid-item"
                    onClick={() => handleSelectImage(image)}
                    style={{cursor: "pointer"}}
                  >
                    <img src={image} alt="Available" />
                  </Box>
                </Col>
              ))}
            </Row>
          </Box>
        </Box>
      </Box>
    </DndContext>
  );
};

ImageGrid.propTypes = {
  selectedImages: PropTypes.arrayOf(PropTypes.string).isRequired,
  restImages: PropTypes.arrayOf(PropTypes.string).isRequired,
  maxSelectable: PropTypes.number, // null means unlimited selection
  updateImages: PropTypes.func.isRequired,
};

export default ImageGrid;
