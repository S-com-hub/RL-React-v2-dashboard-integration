import React, { Dispatch } from 'react';
import {
  Box,
  Pagination,
  Typography,
} from '@mui/material';
import ListingCard from './ListingCard';
import Title from '../../../shared/components/Title/Title';
import { PaginationModel } from '../../../shared/model/Pagination';
import { FilterModel } from '../../../shared/model/FilterModel';
import OrderService from '../../../api/order.service';
import { useDispatch } from 'react-redux';
const Appointment: React.FC = () => {
  const dispatch: Dispatch<any> = useDispatch();
  const [pageDataActiveProps, setPageDataActiveProps] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });
  const [activeSearchTerm, setActiveSearchTerm] = React.useState("");
  const [closedSearchTerm, setClosedSearchTerm] = React.useState("");
  const [currentPageActiveProps, setCurrentPageActiveProps] = React.useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(6);
  const [pageRefresh, setPageRefresh] = React.useState<boolean>(false);

  const SearchComponent = ({ onSearch, onClear, searchType }) => {
    const [searchInputValue, setSearchInputValue] = React.useState(searchType === "active" ? activeSearchTerm : closedSearchTerm);
    const handleInputChange = (event) => {
      setSearchInputValue(event.target.value);
    };

    const handleSubmit = async (event) => {
      event.preventDefault();
      if (onSearch) {
        onSearch(searchInputValue);
      }
    }
    const handleClear = () => {
      setSearchInputValue("");
      onClear();
    }

    return (
      <form onSubmit={handleSubmit} className={"text-end fs-3"}>
        <input
          className="form-input  appointment-search-input"
          type="text"
          placeholder="  Search Address..."
          value={searchInputValue}
          onChange={handleInputChange}
        />
        {searchInputValue && (
          <button
            onClick={handleClear}
            className={"rl-dashboard-button rl-btn-secondary p-1"}
            type={"button"}
          >
            clear
          </button>
        )}
        <button className={"p-1 rl-dashboard-button rl-btn-primary"} type="submit">Search</button>
      </form>
    );
  }

  React.useEffect(() => {
    setPageDataActiveProps((prevState) => ({
      ...prevState,
      rowData: [],
      isLoading: true,
    }));
    const paginationDetails: PaginationModel = {
      page: currentPageActiveProps,
      limit: rowsPerPage,
    };
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      filterParams: "active,new,processing,needs_scheduled,awaiting_confirmation,On Hold,reschedule,completed",
      searchParams: activeSearchTerm,
      relations:
        [
          'ListingPhoto',
          'ListingPhoto.photo',
        ],
    };
    OrderService.getUserAppointmentsList(filterModel).then(
      (response) => {
        if (response.paginationDetails.totalPages < currentPageActiveProps - 1) {
          setCurrentPageActiveProps(1);
        }
        setPageDataActiveProps({
          isLoading: false,
          rowData: response.orderList,
          totalPages:
            response.paginationDetails.totalPages &&
            response.paginationDetails.totalPages,
          totalRows:
            response.paginationDetails.totalCount &&
            response.paginationDetails.totalCount,
        });
        return Promise.resolve();
      },
      (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
      }
    );

  }, [currentPageActiveProps, dispatch, activeSearchTerm, pageRefresh]);

  return (
    <div className="appointments-scope order-history-content mt-4">
      <Title>Active Appointments</Title>
      {pageDataActiveProps.rowData.length > 0 && <Box className=" appointments-controls">
        <Pagination
          count={pageDataActiveProps.totalPages}
          page={currentPageActiveProps}
          onChange={(event, value) => setCurrentPageActiveProps(value)}
          color="primary"
          shape="rounded"
          size="large"
        />
        <SearchComponent
          searchType="active"
          onSearch={(term) => setActiveSearchTerm(term)}
          onClear={() => {
            setActiveSearchTerm("");
            setCurrentPageActiveProps(1);
          }}
        />
      </Box>}

      {pageDataActiveProps.rowData.length > 0 ? (
        <Box className="appointments-list">
          <Box className="appointments-inner">
            {pageDataActiveProps?.rowData?.map((listing) => (
              <ListingCard key={listing.id} listing={listing} setPageRefresh={setPageRefresh} />
            ))}
          </Box>
        </Box>
      ) : <div className="rl-nodata-content mt-2">
        <p>no active appointment data available</p>
      </div>}
    </div>
  );
};

export default Appointment;

