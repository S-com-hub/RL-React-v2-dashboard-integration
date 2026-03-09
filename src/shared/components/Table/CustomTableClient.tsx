import {
  useTable,
  usePagination,
  useSortBy,
  useFilters,
  useGlobalFilter,
} from "react-table";
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableFooter,
} from "@mui/material";

import Pagination from "@mui/lab/Pagination"
import { Filter, SortDown, SortUpAlt } from "react-bootstrap-icons";
import React, {useEffect} from "react";

function ReusableTable({ data, columns, rowsPerPage, noDataMessage=null }) {
  const [pageIndex, internalSetPageIndex] = React.useState(0);
  const [pageSize, internalSetPageSize] = React.useState(rowsPerPage);

  const columnData = React.useMemo(() => columns, [columns]);
  const rowData = React.useMemo(() => data, [data]);
  const [dataLength, setDataLength] = React.useState(data.length);

  const { getTableProps, headerGroups, page, prepareRow, gotoPage, pageCount } =
    useTable(
      {
        columns: columnData,
        data: rowData,
        initialState: {
          pageIndex: pageIndex,
          pageSize: pageSize,
          hiddenColumns: columns
            .filter((col) => col.show === false)
            .map((col) => col.accessor),
        }, // Initial page size
      },
      useFilters,
      useGlobalFilter,
      useSortBy,
      usePagination
    );

    useEffect(() => {
        //only return to 0 if data length changes
        if (data.length !== dataLength) {
            gotoPage(0);
            internalSetPageIndex(0);
            setDataLength(data.length);
        }
    }, [data]);

  return (
    <div>
      {/* <TextField
        // className={classes.filterInput}
        label="Search..."
        variant="outlined"
        onChange={e => {
          setGlobalFilter(e.target.value);
        }}
      /> */}
      <Table {...getTableProps()}>
        {data.length > 0 && (
          <TableHead>
            {headerGroups.map((headerGroup) => (
              <TableRow {...headerGroup.getHeaderGroupProps()}>
                {headerGroup.headers.map((column) => (
                  <TableCell
                    {...column.getHeaderProps(column.getSortByToggleProps())}
                  >
                    {column.render("Header")}
                    {column.isSorted ? (
                      column.isSortedDesc ? (
                        <SortDown />
                      ) : (
                        <SortUpAlt />
                      )
                    ) : (
                      <Filter style={{ display: "none" }} />
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableHead>
        )}

        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length}>
                <div className="rl-nodata-content rl-table-nodata">
                  <p>{ noDataMessage || "No Data Available"}</p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            page.map((row) => {
              prepareRow(row);
              return (
                <TableRow {...row.getRowProps()}>
                  {row.cells.map((cell) => {
                    return (
                      <TableCell {...cell.getCellProps()}>
                        {cell.render("Cell")}
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
      {data.length > 0 && (
        <div className="mt-4 rl-pagination-list">
          <div className="rl-page-count">
            <span className="rl-page-counts">
              {pageIndex * pageSize + 1} &nbsp;
            </span>
            to &nbsp;
            <span className="rl-page-counts">
              {Math.min((pageIndex + 1) * pageSize, data.length)}
            </span>
            &nbsp; of &nbsp;
            <span className="rl-page-counts">{data.length}</span>
          </div>
            <Table>
              <TableFooter className="rl-pagination-client-table">
                <TableRow>
                  <TableCell colSpan={columns.length}>
                    <Pagination
                      count={pageCount}
                      page={pageIndex + 1}
                      color="primary"
                      shape="rounded"
                      onChange={(event, newPage) => {
                        gotoPage(newPage - 1);
                        internalSetPageIndex(newPage-1);

                      }}
                      boundaryCount={1}
                      showFirstButton
                      showLastButton
                      siblingCount={1}
                    />
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
        </div>
      )}
    </div>
  );
}

export default ReusableTable;
