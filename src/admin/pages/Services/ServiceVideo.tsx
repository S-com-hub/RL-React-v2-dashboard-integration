import React, { Dispatch } from "react";
// redux
import { useDispatch } from "react-redux";
// hook-forms
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  FormServiceVideoUpload,
  ServiceVideoUploadSchema,
} from "./ServiceSchema";
// redux
import ProductService from "../../../api/product.service";
import { uploadProductVideos } from "../../../redux/product/product.actions";
// models
import { VideoUploadRequest } from "../../../client/model/VideoUploadRequest";
// utils
import { calculateNearestDuration, getIDFromURL } from "../../../utils/VimeoID";
// ui
import { FormInputText } from "../../../shared/components/FormComponents/FormInputText";
import { FormInputNumber } from "../../../shared/components/FormComponents/FormInputNumber";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { Col, Form, Row } from "react-bootstrap";

interface ServiceVideoProps {
  product_id: any;
  onClose: any;
}

const ServiceVideo: React.FunctionComponent<ServiceVideoProps> = ({
  product_id,
  onClose,
}) => {
  // state
  const dispatch: Dispatch<any> = useDispatch();

  // hook-forms
  const methods = useForm<FormServiceVideoUpload>({
    resolver: yupResolver(ServiceVideoUploadSchema),
  });
  const {
    handleSubmit,
    control,
    reset,
    setValue,
    getValues,
    unregister,
    clearErrors,
    setError,
  } = methods;

  // video upload from vimeo URL
  const vimeoVideoUrlChangeHandler = async (evt: any) => {
    const targetValue = evt.target.value;

    if (targetValue) {
      const urlId = getIDFromURL(targetValue);
      ProductService.getVideoDetailsByID(urlId).then(
        (response) => {
          clearErrors("video_link");
          setValue("video_name", response.name);
          setValue(
            "thumbnail_url",
            response &&
              response.pictures &&
              response.pictures.sizes.length > 0 &&
              response.pictures.sizes[response.pictures.sizes.length - 1].link
          );
          setValue(
            "duration",
            response &&
              response.duration &&
              calculateNearestDuration(response.duration, [30, 120])
          );
          return Promise.resolve();
        },
        (error) => {
          const message =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();
          setValue("video_name", "");

          setError("video_link", {
            type: "custom",
            message: "Video link not found",
          });
        }
      );
    } else {
      setError("video_link", {
        type: "required",
        message: "Please provide a video link",
      });
      setValue("video_name", "");
    }
  };

  // on upload video
  const onSubmit = async (data: FormServiceVideoUpload) => {
    const { video_link, video_name, thumbnail_url, duration } = data;
    let videoData: VideoUploadRequest = {
      product_id,
      product_video: [
        {
          url: video_link,
          discription: video_name,
          thumbnail_url: thumbnail_url,
          duration: duration,
        },
      ],
    };
    reset();
    dispatch(uploadProductVideos(videoData));
    onClose();
  };

  return (
    <Form className="form" autoComplete="off" onSubmit={handleSubmit(onSubmit)}>
      <Form.Group className="mb-5">
        {/* <DropZoneUploader modalClose={toggleModalUploadVideo} /> */}
        <Row className="mb-4 mt-4">
          <Col className="form-group rl-asterisk-input">
            <FormInputText
              placeholder="https://vimeo.com/798821300"
              name="video_link"
              label="Video link"
              control={control}
              customOnChange={(event) => vimeoVideoUrlChangeHandler(event)}
            />
          </Col>

          <Col className="form-group rl-asterisk-input">
            <FormInputText
              placeholder="Drone Video"
              name="video_name"
              label="Video Title"
              control={control}
            />
          </Col>
          {/* <Col xs={12} className="avatar__image-box">
              <Figure>
                <Figure.Image className="avatar__image" alt={getValuesVideo('thumbnail_url')} src={getValuesVideo('thumbnail_url')} />
              </Figure>
            </Col> */}
          <Col
            className="form-group rl-asterisk-input"
            style={{ display: "none" }}
          >
            <FormInputText
              placeholder="Thumbnail URL"
              name="thumbnail_url"
              label="Thumbnail"
              control={control}
            />
          </Col>

          <Col
            className="form-group rl-asterisk-input"
            style={{ display: "none" }}
          >
            <FormInputNumber
              placeholder="Duration"
              name="duration"
              label="Duration"
              control={control}
            />
          </Col>
        </Row>
        <Row className="mb-4 mt-4">
          <Col>
            <CustomButton className="mx-2  rl-btn-primary" type="submit">
              Upload
            </CustomButton>
            <CustomButton className="mx-2 rl-btn-secondary" onClick={onClose}>
              Cancel
            </CustomButton>
          </Col>
        </Row>
      </Form.Group>
    </Form>
  );
};

export default ServiceVideo;
