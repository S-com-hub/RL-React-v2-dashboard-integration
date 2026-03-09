import { FormLabel } from "@mui/material";
import * as React from "react";
import { ButtonGroup } from "react-bootstrap";
import { useDropzone } from "react-dropzone";
import CustomButton from "../Button/CustomButton";

interface DropzoneMultiProps {
  label: string;
}

const DropzoneMulti: React.FunctionComponent<DropzoneMultiProps> = ({
  label,
}) => {
  const {
    acceptedFiles,
    fileRejections,
    // getRootProps,
    // getInputProps,
    isFocused,
    isDragAccept,
    isDragReject,
  } = useDropzone({
    maxFiles: 4,
    accept: {
      'video/mp4': ['.mp4', '.MP4'],
    }
  });

  const onDrop = React.useCallback((acceptedFiles) => {
    acceptedFiles.forEach((file) => {
      const reader = new FileReader();

      reader.onabort = () => console.log("file reading was aborted");
      reader.onerror = () => console.log("file reading has failed");
      reader.onload = () => {
        // Do whatever you want with the file contents
        const binaryStr = reader.result;
        console.log(binaryStr);
      };
      reader.readAsArrayBuffer(file);
    });
  }, []);
  const { getRootProps, getInputProps } = useDropzone({ onDrop });

  const files = acceptedFiles.map((file: any) => (
    <li key={file.path}>
      {file.path} - {file.size} bytes
    </li>
  ));

  return (
    <section className="container">
      <FormLabel component="legend">{label}</FormLabel>
      <div {...getRootProps({ className: "dropzone" })}>
        <input {...getInputProps()} />
        <p>Drag 'n' drop product video files here, or click to select files</p>
      </div>
      <aside>
        {/* <h4>Files</h4> */}
        <ul>
          {acceptedFiles &&
            acceptedFiles.map((file: any) => {
              return (
                <li key={file.path}>
                  {file.path} - {file.size} bytes
                </li>
              );
            })}
        </ul>
      </aside>
      <ButtonGroup>
        <CustomButton>Upload</CustomButton>
        <CustomButton>Cancel</CustomButton>
      </ButtonGroup>
    </section>
  );
};

export default DropzoneMulti;
