import * as React from "react";

interface MultipleImageUploadProps {}

const MultipleImageUpload: React.FunctionComponent<
  MultipleImageUploadProps
> = () => {
  const [fileObj, setFileObj] = React.useState([]);
  const [fileArray, setFileArray] = React.useState([]);
  const [file, setFile] = React.useState([]);

  const uploadMultipleFiles = (e: any) => {
    fileObj.push(e.target.files);
    for (let i = 0; i < fileObj[0].length; i++) {
      fileArray.push(URL.createObjectURL(fileObj[0][i]));
    }
    setFile(fileArray);
  };

  const uploadFiles = (e: any) => {
    e.preventDefault();
  };

  return (
    <form>
      <div className="form-group multi-preview">
        {(fileArray || []).map((url) => (
          <img src={url} alt="..." />
        ))}
      </div>

      <div className="form-group">
        <input
          type="file"
          className="form-control"
          onChange={uploadMultipleFiles}
          multiple
          accept="image/png,"
        />
      </div>
      <button
        type="button"
        className="btn btn-danger btn-block"
        onClick={uploadFiles}
      >
        Upload
      </button>
    </form>
  );
};

export default MultipleImageUpload;
