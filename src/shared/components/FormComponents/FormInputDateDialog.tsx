import React, { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, TextField } from '@mui/material';
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker"

function FormInputDateDialog() {
  const [selectedDate, setSelectedDate] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(true);

  const handleDateChange = (date) => {
    setSelectedDate(date);
  };

  const handleClose = () => {
    setDialogOpen(false);
  };

  return (
    <div>
      <Button onClick={() => setDialogOpen(true)}>Open Dialog</Button>
      <Dialog open={dialogOpen} onClose={handleClose}>
        <DialogTitle>Select a Date</DialogTitle>
         <DialogContent style={{ maxWidth: '300px' }}>
          <DialogContentText>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Select a date"
                value={selectedDate}
                onChange={handleDateChange}
                renderInput={(params) => <TextField {...params} />}
              />
            </LocalizationProvider>
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default FormInputDateDialog;