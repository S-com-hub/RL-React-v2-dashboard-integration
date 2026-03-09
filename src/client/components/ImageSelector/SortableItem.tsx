import React from "react";
import PropTypes from "prop-types";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Box } from "@mui/material";

const SortableItem = ({ id, image, onClick }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    cursor: "grab"
  };

  const handleClick = (e) => {
    e.stopPropagation();
    onClick();
  }

  return (
    <div className={`image-grid-item-container`}>
      <button className={`btn btn-close btn-danger p-1 float-end`}
              onClick={handleClick}></button>
      <Box
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        className="image-grid-item"
      >
        <img src={image} alt="Selected"/>
      </Box>
    </div>

  );
};

SortableItem.propTypes = {
  id: PropTypes.string.isRequired,
  image: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
};

export default SortableItem;
