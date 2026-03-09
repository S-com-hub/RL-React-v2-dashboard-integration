import * as React from "react";
import ImageGallery from "react-image-gallery";
import { SlideModel } from "../../model/Slider";
import "react-image-gallery/styles/css/image-gallery.css";

import { Props } from "./GalleryProps";

interface GalleryProps {
  imagesList?: SlideModel[];
  startIndex?: number;
}

const Gallery: React.FunctionComponent<GalleryProps> = ({
  imagesList,
  startIndex = 0,
}) => {
  const [items, setItem] = React.useState(null);

  React.useEffect(() => {
    if (imagesList) {
      const imageMeta:Props[] = imagesList.map((image, index) => {
        return {
          original: image.addOnImg,
          thumbnail: image.addOnImg,
          description: image.addOnName,
        };
      });
      setItem(imageMeta);
    }
  }, []);
  return (
    <>
      <ImageGallery items={items} showIndex startIndex={startIndex} />
    </>
  );
};

export default Gallery;
