import React, {useState} from "react";
// redux

// ui
import { Col, Form, Row } from "react-bootstrap";
import CustomButton from "../Button/CustomButton";
import { useDebounceEffect } from "./useDebounceEffect";

import UploadService from "../../../api/upload.service";
import { toast } from "react-toastify";
import TableSpinner from "../TableSpinner/TableSpinner";
import {useSelector} from "react-redux";
import {RootState} from "../../../redux/store";


interface VideoUploadProps {
  getVideoURL?: any;
  type?:string
  modalClosed?: any
}

const VideoUpload: React.FunctionComponent<VideoUploadProps> = ({
  getVideoURL,
  type,
  modalClosed,
}) => {
  // state

  // useStates

  const [imgSrc, setImgSrc] = React.useState("");
  const imgRef = React.useRef<HTMLImageElement>(null);

  const [isLoading, setLoading] = React.useState(false);
  const currentCustomer = useSelector((state: RootState) => state.user);
  const selectedAffiliate = useSelector((state: RootState) => state.affiliate.affiliate);
  const [video, setVideo] = useState(null);
  const [videoName, setVideoName] = useState('');

  // functions

  const onSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedVideo = e.target.files[0];
      setVideo(selectedVideo);
      setVideoName(selectedVideo.name);
    }
  };

  const handleUpload = async () => {
    setLoading(true); 
    try {
      let response;
      let successMessage;
      const formData = new FormData();
      formData.append('video', video, videoName);
      formData.append('customer_id', currentCustomer.user?.id || 0);
  
      switch (type) {
        case "landing_page_asset":
          response = await UploadService.uploadLandingPageVideoAsset(selectedAffiliate.id,
            video, videoName, videoName
          );
          successMessage = "Landing page video asset uploaded successfully";
          break;
        default:
          {
            getVideoURL
              ? getVideoURL(
                  video
              )
              : null;
          }
          break;
      }
  
      if (response) {
        await getVideoURL(response);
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
  

  return (
    <>
      <Form.Group className="mb-4">
        <Row>
          <Col>
            <Form.Control
              type="file"
              accept="video/*"
              onChange={onSelectFile}
            />
          </Col>
        </Row>
      </Form.Group>

      {isLoading ? (
        <TableSpinner />
      ) : (
        <Row className="mb-4 mt-4 rl-modal-btn">
          <Col>
            <CustomButton
              className="rl-btn-primary"
              onClick={handleUpload}
              disabled={!video}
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
export default VideoUpload;
