import React, { useCallback, useState, useRef, useEffect } from "react";
import { Typography, Box, CircularProgress } from "@mui/material";
import {
  FileEarmark,
  FiletypeJpg,
  FiletypePdf,
  FiletypePng,
  PencilSquare,
  Trash3Fill,
} from "react-bootstrap-icons";
import CustomButton from "../Button/CustomButton";
import { Col, Row } from "react-bootstrap";
import { clearDataFromLocalStorage } from "../../../utils/FileReader";

interface UploadComponentProps {
  onUpload: (files: File | File[]) => void;
  onDelete: any;
  showEditButton?: boolean;
}

const UploadComponent: React.FC<UploadComponentProps> = ({
  onUpload,
  onDelete,
    showEditButton = true,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showDropzone, setShowDropzone] = useState(true); // Initially show the dropzone
  const [fileSelectionCanceled, setFileSelectionCanceled] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Function to save the selectedFile in localStorage
  const saveSelectedFileToLocalStorage = (file: File) => {
    try {
      console.log("Original file object:", file);

      const fileDetails = {
        name: file.name,
        type: file.type,
        size: file.size,
      };

      console.log("File details object:", fileDetails);

      const serializedFile = JSON.stringify(fileDetails);
      localStorage.setItem("selectedFile", serializedFile);
      console.log("File details saved to localStorage:", fileDetails);
    } catch (error) {
      console.error("Error saving file details to localStorage:", error);
    }
  };

  // Function to retrieve the selectedFile from localStorage
  const getSelectedFileFromLocalStorage = (): File | null => {
    try {
      const serializedFile = localStorage.getItem("selectedFile");
      if (serializedFile) {
        return JSON.parse(serializedFile);
      }
    } catch (error) {
      console.error("Error retrieving file from localStorage:", error);
    }
    return null;
  };

 
  // Check for a selectedFile in localStorage when the component mounts
  useEffect(() => {
    const storedFile = getSelectedFileFromLocalStorage();
    if (storedFile) {
      setSelectedFile(storedFile);
      setShowDropzone(false);
    }
  }, []); // Empty dependency array means this effect runs only once on mount

  // Update the selectedFile and save to localStorage when a file is selected
  const onDrop = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        setIsLoading(true);
        const firstFile = files[0];

        console.log("Selected File:", firstFile); // Log the selected file

        // Simulate a delay for the upload process
        setTimeout(() => {
          setIsLoading(false);
          onUpload(files.length === 1 ? firstFile : Array.from(files));
          setSelectedFile(firstFile);
          setShowDropzone(false);
          setFileSelectionCanceled(false);
          saveSelectedFileToLocalStorage(firstFile); // Save selectedFile to localStorage
        }, 2000);
      } else {
        setFileSelectionCanceled(true);
      }
    },
    [onUpload]
  );

  const getFileIcon = (fileType: string) => {
    switch (fileType) {
      case "image/jpeg":
        return <FiletypeJpg />;
      case "image/png":
        return <FiletypePng />;
      case "application/pdf":
        return <FiletypePdf />;
      default:
        return <FileEarmark />;
    }
  };

  const handleDelete = () => {
    setSelectedFile(null);
    setShowDropzone(true); // Show the dropzone when the file is deleted
    setFileSelectionCanceled(false); // Reset the flag
    clearDataFromLocalStorage("selectedFile");
    onDelete();
  };

  const handleEdit = () => {
    setShowDropzone(true); // Show the dropzone when the "Edit" button is clicked
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div>
      {showDropzone &&
        !fileSelectionCanceled && ( // Conditionally render the dropzone
          <div style={dropzoneStyles} onClick={handleEdit}>
            <p className="rl-text-input">
              {selectedFile ? "Edit the file" : "CLICK TO SELECT A FILE"}
            </p>
            {isLoading && <CircularProgress />}
          </div>
        )}

      {selectedFile && (
        <div>
          <Row>
            <Typography variant="h6">Selected File:</Typography>
            <div className="rl-uploaded-file-mls">
              {getFileIcon(selectedFile.type)}
              <Typography className="mb-3 rl-mls-fileuploaded-p">
                {selectedFile.name}
              </Typography>
            </div>
          </Row>
          <Row className="rl-mls-input-btn">
            <Col>
              {showEditButton && (
                  <CustomButton
                      className="rl-btn-primary btn btn-primary btn-md"
                      icon={<PencilSquare />}
                      onClick={handleEdit}
                  >
                    <span>Edit</span>
                  </CustomButton>
              )}

              <CustomButton
                className="rl-btn-secondary btn btn-primary btn-md mx-3"
                icon={<Trash3Fill />}
                onClick={handleDelete}
              >
                <span>Delete</span>
              </CustomButton>
            </Col>
          </Row>
        </div>
      )}

      <Box mt={2}>
        {selectedFile ? null : <Typography>No File Selected</Typography>}
      </Box>

      <input
        type="file"
        accept="image/*,.pdf"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={onDrop}
      />
    </div>
  );
};

const dropzoneStyles: React.CSSProperties = {
  border: "2px dashed #cccccc",
  borderRadius: "4px",
  padding: "20px",
  textAlign: "center",
  cursor: "pointer",
};

export default UploadComponent;
