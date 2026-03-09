import React, {useState} from "react";
// redux

// ui
import ReactCrop, {
  centerCrop,
  makeAspectCrop,
  Crop,
  PixelCrop,
} from "react-image-crop";
import { canvasPreview } from "./canvasPreview";
import { Col, Form, Row } from "react-bootstrap";
import CustomButton from "../Button/CustomButton";
import { useDebounceEffect } from "./useDebounceEffect";
import "react-image-crop/dist/ReactCrop.css";

import UploadService from "../../../api/upload.service";
import { toast } from "react-toastify";
import TableSpinner from "../TableSpinner/TableSpinner";
import {useSelector} from "react-redux";
import {RootState} from "../../../redux/store";

const centerAspectCrop = (
  mediaWidth: number,
  mediaHeight: number,
  aspect: number
) => {
  return centerCrop(
    makeAspectCrop(
      {
        unit: "%",
        width: 90,
      },
      aspect,
      mediaWidth,
      mediaHeight
    ),
    mediaWidth,
    mediaHeight
  );
};

interface ImageUploadProps {
  getImageURL?: any;
  onImageCropped?: any;
  type?:string
  modalClosed?: any
  previewImage?: boolean;
}

const ImageUpload: React.FunctionComponent<ImageUploadProps> = ({
  getImageURL,
  onImageCropped,
  type,
  modalClosed,
  previewImage = true
}) => {
  // state

  // useStates

  const [imgSrc, setImgSrc] = React.useState("");
  const previewCanvasRef = React.useRef<HTMLCanvasElement>(null);
  const imgRef = React.useRef<HTMLImageElement>(null);
  const [crop, setCrop] = React.useState<Crop>();
  const [completedCrop, setCompletedCrop] = React.useState<PixelCrop>();
  const [aspect, setAspect] = React.useState<number | undefined>();

  const [isLoading, setLoading] = React.useState(false);
  const currentCustomer = useSelector((state: RootState) => state.user);
  const selectedAffiliate = useSelector((state: RootState) => state.affiliate.affiliate);
  const [image, setImage] = useState(null);
  const [imageName, setImageName] = useState('');

  // functions

  const onSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setCrop(crop); // Makes crop preview update between images.
      const reader = new FileReader();
      reader.addEventListener("load", () => {
            setImgSrc(reader.result!.toString() || "")
          }
      );
      reader.readAsDataURL(e.target.files[0]);
      const selectedImage = e.target.files[0];
      setImage(selectedImage);
      setImageName(selectedImage.name);
    }
  };

  const handleUpload = async () => {
    setLoading(true); 
    try {
      let response;
      let successMessage;
      const formData = new FormData();
      formData.append('image', image, imageName);
      formData.append('customer_id', currentCustomer.user?.id || 0);
  
      switch (type) {
        case "logo":
          response = await UploadService.uploadLogo(formData);
          successMessage = "Logo image uploaded successfully";
          break;
        case "marketing_alt":
          response = await UploadService.uploadMarketingAltHeadshot(
            formData
          );
          successMessage = "Headshot image uploaded successfully";
          break;
        case "headshot":
          response = await UploadService.uploadHeadshot(
            formData
          );
          successMessage = "Headshot image uploaded successfully";
          break;
        case "brokerage_logo":
          response = await UploadService.uploadBrokerageIcon(formData);
          successMessage = "Brokerage logo image uploaded successfully";
          break;
        case "title_company_logo":
          response = await UploadService.uploadTitleCompanyIcon(formData);
          successMessage = "Title company logo image uploaded successfully";
          break;
        case "featured_addon":
          response = await UploadService.uploadFeaturedImage(
            previewCanvasRef.current ? previewCanvasRef.current.toDataURL() : imgSrc
          );
          successMessage = "Product image uploaded successfully";
          break;
        case "landing_page_asset":
          response = await UploadService.uploadLandingPageImageAsset(selectedAffiliate.id,
            previewCanvasRef.current ? previewCanvasRef.current.toDataURL() : imgSrc, imageName, imageName
          );
          successMessage = "Landing page asset image uploaded successfully";
          break;
        default:
          {
            getImageURL
              ? getImageURL(
                previewCanvasRef.current
                  ? previewCanvasRef.current.toDataURL()
                  : imgSrc
              )
              : null;
          }
          break;
      }
  
      if (response) {
        await getImageURL(response);
        toast.success(successMessage);
      }
    } catch (error) {
      // Handle any errors that occur during the upload.
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        error.message ||
        error.toString();
      toast.warning(message, {autoClose: false});
    }
  
    await setLoading(false);
 
  };
  

  const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    if (aspect) {
      const { width, height } = e.currentTarget;
      setCrop(centerAspectCrop(width, height, aspect));
      onImageCropped(crop);
    }
  };

  useDebounceEffect(
    async () => {
      if (
        completedCrop?.width &&
        completedCrop?.height &&
        imgRef.current &&
        previewCanvasRef.current
      ) {
        // We use canvasPreview as it's much faster than imgPreview.
        canvasPreview(
          imgRef.current,
          previewCanvasRef.current,
          completedCrop,
          1,
          0
        );
      }
    },
    100,
    [completedCrop, 1, 0]
  );

  return (
    <>
      <Form.Group className="mb-4">
        <Row>
          <Col>
            <Form.Control
              type="file"
              accept="image/png, image/jpeg, image/svg"
              onChange={onSelectFile}
            />
          </Col>
        </Row>
      </Form.Group>
      {previewImage && (
        <Form.Group className="upl-image-crop d-flex">
          <Row className="align-items-end">
            {Boolean(imgSrc) && (
              <Row>
                <Col className="crop-box mt-3">
                  {/*<ReactCrop*/}
                  {/*    crop={crop}*/}
                  {/*    onChange={(_, percentCrop) => setCrop(percentCrop)}*/}
                  {/*    onComplete={(c) => setCompletedCrop(c)}*/}
                  {/*    aspect={undefined}*/}
                  {/*    minWidth={50}*/}
                  {/*    minHeight={50}*/}
                  {/*>*/}
                  {/*</ReactCrop>*/}
                  <img
                    ref={imgRef}
                    alt="Crop me"
                    src={imgSrc}
                    style={{
                      transform: `scale(${1}) rotate(${0}deg)`,
                      maxWidth: '200px',
                    }}
                    onLoad={onImageLoad}
                  />
                </Col>
              </Row>
            )}

            <Col md={6}>
              {Boolean(completedCrop) && (
                <Row>
                  <Col className="prev-box">
                  <span
                    className="prev-title mb-1"
                    style={{display: "block"}}
                  >
                    Preview
                  </span>
                    <canvas
                      ref={previewCanvasRef}
                      style={{
                        border: "1px solid black",
                        objectFit: "contain",
                        width: completedCrop!.width,
                        height: completedCrop!.height,
                      }}
                    />
                  </Col>
                </Row>
              )}
            </Col>
          </Row>
        </Form.Group>
      )}

      {isLoading ? (
        <TableSpinner />
      ) : (
        <Row className="mb-4 mt-4 rl-modal-btn">
          <Col>
            <CustomButton
              className="rl-btn-primary"
              onClick={handleUpload}
              disabled={!imgSrc}
            >
              Upload
            </CustomButton>

            {modalClosed && (
              <CustomButton
                className="mx-3 rl-btn-secondary"
                onClick={modalClosed}
              >
                Cancel
              </CustomButton>
            )}

          </Col>
        </Row>
      )}
    </>
  );
};
export default ImageUpload;
