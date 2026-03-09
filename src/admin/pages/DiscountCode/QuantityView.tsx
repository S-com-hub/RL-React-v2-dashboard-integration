import React, { useCallback, useEffect, useState } from 'react'
import { ButtonGroup, Col, Container, Row } from 'react-bootstrap';
import Title from '../../../shared/components/Title/Title';
import CustomTable from '../../../shared/components/Table/CustomTable';
import SearchComponent from '../../../shared/components/Search/Search';
import { Search } from 'react-bootstrap-icons';
import { DateRangePicker } from 'rsuite';
import 'rsuite/dist/rsuite.css';
import { useLocation, useNavigate, useParams } from "react-router-dom";
import DiscountCodeService from '../../../api/discount.service';
import { PaginationModel } from '../../../shared/model/Pagination';
import { debounce, now } from "lodash";
import CustomButton from '../../../shared/components/Button/CustomButton';
import { ConnectingAirportsOutlined } from '@mui/icons-material';
import { Card, CardContent, Checkbox, Typography } from '@mui/material';


function QuantityView() {
  let navigate = useNavigate();
  const { id } = useParams();


  const [pageData, setPageData] = React.useState({
    rowData: [],
    isLoading: true,
    totalPages: 0,
    totalRows: 0,
  });
  const [selectedDate, setSelectedDate] = React.useState<{
    startDate: number;
    endDate: number;
  }>({ startDate: null, endDate: null });
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(100);
  const [discountCodeSearchParamData, setDiscountCodeSearchParamData] =
    React.useState("");
  const [orderTotal, setOrderTotal] = React.useState<number>(0);
  const [selectedDateRange, setSelectedDateRange] = React.useState<DateRange | null>(null);
  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)

  useEffect(() => {
    const serializedDateRange = localStorage.getItem('dateRange');
    const dateRange = JSON.parse(serializedDateRange);
    if (dateRange) {
      setSelectedDate({ startDate: dateRange.startDate, endDate: dateRange.endDate })
    }

  }, [])

  useEffect(() => {
    if (selectedDate.startDate !== null) {
      setStartDate(new Date(selectedDate.startDate * 1000));
    } else {
      setStartDate(null);
    }

    if (selectedDate.endDate !== null) {
      setEndDate(new Date(selectedDate.endDate * 1000));
    } else {
      setEndDate(null);
    }
  }, [selectedDate]);

  const rediretToList = (id) => {
    navigate(`/order-history/manage-listing/${id}`);
  }

  const [columns] = React.useState([
    {
      Header: "wo#",
      accessor: "id",
      // show: true,
      Cell: (props) => {
        const rowIdx = props.row.values;
        return (
          <>
            <div className="rl-table-icon rl-table-seelist">
              <span className="text-muted">
                <ButtonGroup>
                  <CustomButton
                    onClick={() => rediretToList(rowIdx.id)}>
                    {rowIdx.id}
                  </CustomButton>
                </ButtonGroup>
              </span>
            </div>
          </>
        );
      },
    },
    {
      Header: "Customer Name ",
      accessor: "customer_name",
      show: true,
    },
    {
      Header: "Address",
      accessor: "address",
      Cell: (props) => {
        const rowIdx = props.row.values;
        return (
          <>
            <div className="rl-table-icon rl-table-seelist">
              <span className="text-muted">
                <ButtonGroup>
                  <CustomButton
                    onClick={() => rediretToList(rowIdx.id)}>
                    {rowIdx.address}
                  </CustomButton>
                </ButtonGroup>
              </span>
            </div>
          </>
        );
      },
    },
    {
      Header: "Order Total",
      accessor: "order_total",
      show: true,
    },
    {
      Header: "Order Date",
      accessor: "order_date",
      show: true,
    },
    {
      Header: "Billing Status",
      accessor: "billing_status",
      show: true,
    },



  ]);

  const DateFormat = React.useCallback((dateString: any) => {
    const date = new Date(dateString);
    const timestampInMilliseconds = date.getTime();
    const timestampInSeconds = Math.floor(timestampInMilliseconds / 1000);
    return timestampInSeconds;

  }, []);

  const handleDateChange = (date: any) => {

    setSelectedDateRange(date);
    if (date != null) {
      setSelectedDate({
        startDate: DateFormat(date[0]),
        endDate: DateFormat(date[1]),
      });
    } else {
      setSelectedDate({
        startDate: null,
        endDate: null,
      });
    }
  };

  const discountCodeSearch = (e: any) => {
    setDiscountCodeSearchParamData(e.target.value);
    setCurrentPage(1);
  };

  const fetchListingByCode = useCallback(
    debounce((id, paginationDetails, selectedDate, searchParams) => {
      const ids = [];
      ids.push(id)
      const filterModel = {
        paginationDetails,
        searchParams,
        filterObj: { date: selectedDate },
      };
      DiscountCodeService.getListingListByCode(ids, filterModel).then(
        (response) => {
          setPageData(prev => ({
            ...prev,
            isLoading: false,
            rowData: response?.listing,
            totalPages: response?.paginationDetails?.totalPages,
            totalRows: response?.paginationDetails?.totalCount,
          }));
        },
        (error) => {
          const message =
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString();
          console.error(message);
        }
      );

    }, 300),
    [] 
  );

  type DateRange = [Date, Date];

  useEffect(() => {
    const initialDateRange: DateRange = [startDate, endDate];
    setSelectedDateRange(initialDateRange);

  }, [startDate, endDate])


  useEffect(() => {
    setPageData((prevState) => ({
      ...prevState,
      rowData: [],
      isLoading: true,
    }));

    const paginationDetails: PaginationModel = {
      page: currentPage,
      limit: rowsPerPage,
    };

    fetchListingByCode(id, paginationDetails, selectedDate, discountCodeSearchParamData);


  }, [id, selectedDate, discountCodeSearchParamData])



  useEffect(() => {
    const sum = pageData.rowData.reduce((acc, data) => {
      const orderTotal = parseFloat(data.order_total) || 0;
      return acc + orderTotal;
    }, 0);

    setOrderTotal(sum);
  }, [pageData]);


  const downloadFile = ({ data, fileName, fileType }) => {
    const blob = new Blob([data], { type: fileType })
    const a = document.createElement('a')
    a.download = fileName
    a.href = window.URL.createObjectURL(blob)
    const clickEvt = new MouseEvent('click', {
      view: window,
      bubbles: true,
      cancelable: true,
    })
    a.dispatchEvent(clickEvt)
    a.remove()
  }

  const exportToCsv = e => {
    e.preventDefault()
    let headers = ['Id,Name,Address,Order Total, Order Date,Billing Status']

    let usersCsv = pageData.rowData.reduce((acc, user) => {
      const { id, customer_name, address, order_total, order_date, billing_status } = user
      acc.push([id, customer_name, address, order_total, order_date, billing_status].join(','))
      return acc
    }, [])
    downloadFile({
      data: [...headers, ...usersCsv].join('\n'),
      fileName: now() + '_users.csv',
      fileType: 'text/csv',
    })
  }
  return (
    <Container fluid>
      <Row>
        <Col md={6}>
          <Row>
            <Col>
              <Card className='mb-5'>
                <CardContent style={{ textAlign: 'center', padding: '10px 0px' }}>
                  <Typography variant="h5" gutterBottom>
                    Code :  <strong>{pageData.rowData[0]?.coupon_code.toLowerCase()}</strong>
                  </Typography>
                </CardContent>
              </Card>
            </Col>
            <Col>
              <Card className='mb-5'>
                <CardContent style={{ textAlign: 'center', padding: '10px 0px' }}>
                  <Typography variant="h5" gutterBottom>
                    Count :  <strong>{pageData.rowData?.length}</strong>
                  </Typography>
                </CardContent>
              </Card>
            </Col>
            <Col>
              <Card className='mb-5'>
                <CardContent style={{ textAlign: 'center', padding: '10px 0px' }}>
                  <Typography variant="h5" gutterBottom>
                    Order Total :  <strong>${orderTotal}</strong>
                  </Typography>
                </CardContent>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>

      <div className="rl-common-content">
        <Row className="rl-table-header mb-4">
          <Col md={3} lg={3} className="rl-table-search" >
            <DateRangePicker
              // defaultCalendarValue={initialDateRange}
              placeholder="Date Range filter"
              style={{ width: 300, }}
              onChange={handleDateChange}
              value={selectedDateRange}
            />
          </Col>
          <Col md={3} lg={3} className="rl-table-search">
            <SearchComponent
              placeholder="Search Discount Code"
              label="discount_code_search"
              end_icon={<Search />}
              onSearchComponent={discountCodeSearch}
            />
          </Col>
          <Col md="auto" className="text-end">
            <CustomButton
              className="rl-btn-primary"
              onClick={exportToCsv}
            >
              Download All
            </CustomButton>
          </Col>

        </Row>
        <Row className="rl-admin-table rl-custom-pagination">
          <Col className="mt-3">
            <CustomTable
              columns={columns}
              data={pageData.rowData}
              isLoading={pageData.isLoading}
              manualPagination={false}
              getSelectedPage={1}
              totalRows={20}
              rowsPerPage={20}
              currentPage={1}
            />
          </Col>
        </Row>
      </div>
    </Container >
  )
}

export default QuantityView
