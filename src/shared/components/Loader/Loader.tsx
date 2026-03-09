import React from "react";
import SpinnerComponent from "react-bootstrap/Spinner";
interface SpinnerProps {}

const CustomSpinner: React.FunctionComponent<SpinnerProps> = () => {
  return (
    <div className="custom-spinner" style={{ textAlign: 'center' }}>
      <SpinnerComponent 
      animation="border" 
      role="status"
      style={{ fontSize: '100px', marginBottom: '20px' ,color:' rgb(242, 110, 33)'}}
      >
        <span className="visually-hidden">Loading...</span>
      </SpinnerComponent>
      <p className="loading-message" style={{ fontSize: '24px', fontWeight: 'bold' }}>Downloading images...</p>
    </div>
  );
};

export default CustomSpinner;
