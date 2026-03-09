import React, { Dispatch } from "react";
import { TableContainer } from "@mui/material";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";

interface WidgetTaleProps {
  tableData: any;
}

const WidgetTale: React.FunctionComponent<WidgetTaleProps> = ({
  tableData,
}) => {
  return (
    <TableContainer component={Paper} style={{ maxHeight: 210 }}>
      <Table>
        <TableHead>
          <TableRow>
            {tableData.map((item, index) => {
              return <TableCell key={index}>{item.label} </TableCell>;
            })}
          </TableRow>
        </TableHead>

        <TableBody>
          return (
          <TableRow>
            {tableData.map((item, index) => {
              <TableCell key={index}>{item.name}</TableCell>;
            })}
          </TableRow>
          );
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default WidgetTale;
