import * as React from "react";
import SunEditor from "suneditor-react";
import "suneditor/dist/css/suneditor.min.css";
import { BasicEditorOptions, EditorOptions } from "../../../constants/Dynamic";
import AnnouncementService from "../../../api/annoucement.service";
import axiosInstance from "../../../api/main";

const TextEditor = ({ onChange, value, style = '' }) => {
  
  const handleImageUploadBefore = (files, info, uploadHandler) => {
    const file = files[0];
    if (file) {
      uploadToBackend(file)
        .then((imageUrl) => {
          uploadHandler({
            result: [
              {
                url: imageUrl,
                name: file.name,
                size: file.size,
              },
            ],
          });
        })
        .catch((error) => {
          console.error("Image upload failed:", error);
          uploadHandler({
            errorMessage: 'Image upload failed',
            result: [],
          });
        });
    } else {
      uploadHandler([]);
    }
    return undefined;
  };
  const uploadToBackend = async (file) => {
    const formData = new FormData();
    formData.append('image', file);
      
    const response = await axiosInstance.post('/announcement/imageUpload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data.image_url;
  };

  const getEditorOptions = () => {
    if (style == 'basic') {
      return BasicEditorOptions as any;
    }
    return EditorOptions as any;
  }

  return (
    <React.Fragment>
      <div className="editor">
      <SunEditor
          setContents={value}
          setOptions={getEditorOptions()}
          onChange={onChange}
          onImageUploadBefore={handleImageUploadBefore}
        />
      </div>
    </React.Fragment>
  );
};

export default TextEditor;
