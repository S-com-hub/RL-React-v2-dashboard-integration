import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import * as React from "react";
import { useTable, useRowSelect, useSortBy } from "react-table";
import TableSpinner from "../TableSpinner/TableSpinner";
import { Pagination, Checkbox, TableFooter } from "@mui/material";
import { useLocation } from "react-router-dom";
import { Filter, SortDown, SortUp, SortUpAlt } from "react-bootstrap-icons";

interface CustomTableProps {
  columns: any;
  data: any;
  isLoading: boolean;
  manualPagination: boolean;
  count?: any;
  pageSizes?: any;
  getSelectedPage?: any;
  totalRows?: any;
  rowsPerPage?: number;
  ids?: any;
  currentPage?: number;
  showCheckbox?: boolean;
  onRowSelectStateChange?: any;
  updateMyData?: any;
  updateVisibilityData?: any;
  sortBy?: any;
  noDataMessage?: any;
  footer?: boolean;
  handleChange?: any;
}

const CustomTable: React.FunctionComponent<CustomTableProps> = ({
  columns,
  data,
  sortBy,
  isLoading,
  manualPagination = false,
  totalRows,
  rowsPerPage,
  currentPage,
  getSelectedPage,
  showCheckbox = false,
  onRowSelectStateChange,
  updateMyData,
  updateVisibilityData,
  noDataMessage = "No data Available",
  footer,
  handleChange,

  // count,
  // pageSizes
}) => {
  const location = useLocation();

  const [page, setPage] = React.useState(currentPage);

  const handlePageChange = (event, value) => {
    setPage(value);
    getSelectedPage(value);
  };
  React.useEffect(() => {
    if (page) {
      setPage(page);
    }
  }, [page]);

  React.useEffect(() => {
    const pathArray = location.pathname.split("/");

    if (pathArray.includes("manage-package")) {
      showCheckbox = true;
    }
  }, []);

  // Calculating max number of pages
  const noOfPages = Math.ceil(totalRows / rowsPerPage);

  const columnData = React.useMemo(() => columns, [columns]);
  const rowData = React.useMemo(() => data, [data]);
  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    rows,
    prepareRow,
    footerGroups,
    selectedFlatRows,
    state: { selectedRowIds },
  } = useTable(
    {
      columns: columnData,
      updateMyData,
      updateVisibilityData,
      data: rowData,
      initialState: {
        // sortBy: rowData,
        hiddenColumns: columns
          .filter((col) => col.show === false)
          .map((col) => col.accessor),
      },

      // autoResetSelectedRows: false,
      // getRowId: (row) => row.id,
      // stateReducer: stateReducer(ids),
    },
    useSortBy,
    useRowSelect,
    (hooks) => {
      if (
        hooks.visibleColumns &&
        location.pathname.split("/").includes("manage-package") &&
        showCheckbox
      ) {
        hooks.visibleColumns.push((columns) => [
          {
            id: "selection",
            Header: ({ getToggleAllRowsSelectedProps }) => (
              <Checkbox {...getToggleAllRowsSelectedProps()} />
            ),
            Cell: ({ row }) => {
              return <Checkbox {...row.getToggleRowSelectedProps()} />;
            },
          },
          ...columns,
        ]);
      }
    }
  );

  React.useEffect(() => {
    const selectedArr = selectedFlatRows.map((d) => d.original);

    onRowSelectStateChange?.(selectedArr);
  }, [onRowSelectStateChange, selectedRowIds]);

  const emptyRows =
    rowsPerPage - Math.min(rowsPerPage, rows.length - page * rowsPerPage);
  return (
    <>
      <>
        <TableContainer>
          <Table {...getTableProps()}>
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
            {isLoading ? null : (
              <>
                {rows.length && rows.length > 0 ? (
                  <TableBody {...getTableBodyProps()}>
                    {rows.map((row, i) => {
                      prepareRow(row);
                      return (
                        <TableRow {...row.getRowProps()} index={i}>
                          {row.cells.map((cell) => {
                            return (
                              <TableCell {...cell.getCellProps()}>
                                {cell.render("Cell")}
                              </TableCell>
                            );
                          })}
                        </TableRow>
                      );
                    })}
                  </TableBody>
                ) : (
                  <TableBody>
                    <TableRow>
                      <TableCell colSpan={12}>
                        <div className="rl-nodata-content rl-table-nodata">
                          <p>{noDataMessage}</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                )}
              </>
            )}
            <TableFooter>
              {footerGroups.map((group) => (
                <TableRow {...group.getFooterGroupProps()}>
                  {group.headers.map((column) => (
                    <TableCell {...column.getFooterProps()}>
                      {column.render("Footer")}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableFooter>
          </Table>
          {!manualPagination && totalRows > rowsPerPage && (
            <div className="mt-4 rl-pagination-list">
              <div className="rl-page-count">
                <span className="rl-page-counts">
                  {currentPage * rowsPerPage - rowsPerPage + 1} &nbsp;
                </span>
                to &nbsp;
                {totalRows > currentPage * rowsPerPage ? (
                  <span className="rl-page-counts">
                    {currentPage * rowsPerPage}
                  </span>
                ) : (
                  <span className="rl-page-counts">{totalRows}</span>
                )}
                &nbsp; of &nbsp;
                <span className="rl-page-counts">{totalRows}</span>
              </div>
              <Pagination
                count={noOfPages}
                page={currentPage}
                siblingCount={1}
                boundaryCount={1}
                color="primary"
                // variant="outlined"
                shape="rounded"
                onChange={(event, value) => handlePageChange(event, value)}
              />
            </div>
          )}
          {/* {showCheckbox && (
            <p>Selected Rows: {Object.keys(selectedRowIds).length}</p>
          )} */}
          {isLoading && <TableSpinner />}
        </TableContainer>
      </>
    </>
  );
};

export default CustomTable;
