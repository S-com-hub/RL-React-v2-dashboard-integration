import CircularProgress from "@mui/material/CircularProgress";
import * as React from "react";



interface ToastSpinnerProps {
  message: string;
  type: "loading" | "success" | "error";
}

const ToastSpinner: React.FunctionComponent<ToastSpinnerProps> = ({
  message,
  type,
}) => {
  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
    {type === 'loading' &&       <CircularProgress />}
    <span>{message}</span>
  </div>
  );
};

export default ToastSpinner;
