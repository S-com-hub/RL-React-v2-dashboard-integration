import React, { Dispatch } from "react";
import "react-dropzone-uploader/dist/styles.css";
import Dropzone from "react-dropzone-uploader";
import Layout from "./Layout";

import { useLocation } from "react-router-dom";
import { VideoUploadRequest } from "../../../client/model/VideoUploadRequest";

import { useDispatch } from "react-redux";
import { BASE_URL } from "../../../config";
import { uploadProductVideos } from "../../../redux/product/product.actions";

interface DropZoneUploaderProps {
  modalClose: any;
}

const DropZoneUploader: React.FunctionComponent<DropZoneUploaderProps> = ({
  modalClose,
}) => {
  const location = useLocation();
  const dispatch: Dispatch<any> = useDispatch();

  const getUploadParams = ({ file, meta }) => {
    const body = new FormData();
    body.append("video", file);
    return { url: `${BASE_URL}/product/video`, body };
  };

  const handleSubmit = (files, allFiles) => {
    const URLArr = [];
    console.log(files.map((f) => f.meta));

    files.map((file, index) => {
      const json = JSON.parse(file.xhr.response);
      URLArr.push({
        url: json.data.video_url.Location,
        discription: file.file.name,
      });
    });

    const urlArr = URLArr.map((item) => item);

    let reqData: VideoUploadRequest = {
      product_id: +location.pathname.split("/").pop(),
      product_video: urlArr,
    };

    dispatch(uploadProductVideos(reqData));
    // dispatch(getProductById(+location.pathname.split("/").pop()))
  };

  return (
    <Dropzone
      getUploadParams={getUploadParams}
      LayoutComponent={Layout}
      onSubmit={handleSubmit}
      //   classNames={{ inputLabelWithFiles: defaultClassNames.inputLabel }}
      inputContent="Drop Files (Custom Layout)"
    />
  );
};

export default DropZoneUploader;
