import { Dispatch, useCallback, useEffect, useState } from "react";
import { Col, InputGroup, Row } from "react-bootstrap";
import CustomTable from "../../../shared/components/Table/CustomTable";
import ListingService from "../../../api/listing.service";
import { debounce } from "lodash";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { getAppointmentDetail, getPhotosList } from "../../../redux/order/order.actions";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Input } from "@mui/material";
import InputGroupText from "react-bootstrap/InputGroupText";

const ListingTable = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [listingId, setListingId] = useState("");
  const [listingAddress, setListingAddress] = useState("");
  const [listingCity, setListingCity] = useState("");
  const [listingState, setListingState] = useState("");
  const [orderStartDate, setOrderStartDate] = useState("");
  const [orderEndDate, setOrderEndDate] = useState("");
  const [filters, setFilters] = useState({
    customer_name: "", customer_email: "", customer_id: "",
    listing_id: "", listing_address: "", listing_date: "", listing_city: "", listing_state: "",
    order_start_date: "", order_end_date: "",
  });
  const [tableData, setTableData] = useState(null);

  const formatTableData = (data: any) => {
    return listings.map((item: any) => {
      const order_date = new Date(item.created_ts * 1000).toLocaleDateString("en-US", {month: "2-digit", day: "2-digit", year: "numeric"});
      const isSubOrder = item.id !== item.original_order
      return {
        id: item.id,
        address: (isSubOrder ? " * ": "") + item.address,
        customer_name: item.customer.name,
        billing_status: item.billing_status,
        order_date,
        is_suborder: isSubOrder,
        original_order: item.original_order
      }
    })
  }

  useEffect(() => {
    setLoading(true);
    ListingService.getListings(filters)
      .then(response => {
        setListings(response);
        setError(null)
        setLoading(false);
      })
      .catch(error => {
        setError(error.message);
        setLoading(false);
      });
  }, [filters]);

  useEffect(() => {
    setTableData(formatTableData(listings));
  }, [listings]);

  const debounceFilterUpdate = useCallback(debounce((updatedFilters) => {
      setFilters(updatedFilters);
    }, 300
  ), [])

  const getFilters = () => {
    return (
      <div>
        <Row className={"mb-3"}>
          <Col md={2}>
            <label className={'w-100'}>
              <h4>Customer Name</h4>
              <input type="text" className={'form-control'} value={customerName} onChange={(e) => {
                setCustomerName(e.target.value);
                debounceFilterUpdate({...filters, customer_name: e.target.value});
              }}/>
            </label>
          </Col>

          <Col md={2}>
            <label className={'w-100'}>
              <h4>Customer Email</h4>
              <input type="text" className={'form-control'} value={customerEmail} onChange={(e) => {
                setCustomerEmail(e.target.value);
                debounceFilterUpdate({...filters, customer_email: e.target.value});
              }}/>
            </label>
          </Col>
        </Row>

        <Row className={'mb-3'}>
          <Col md={2}>
            <label className={'w-100'}>
              <h4>WorkOrder Id</h4>
              <input type="text" className={'form-control'} value={listingId} onChange={(e) => {
                setListingId(e.target.value);
                debounceFilterUpdate({...filters, listing_id: e.target.value})
              }}/>
            </label>
          </Col>
          {/*<Col md={3}>*/}
          {/*  <label className={'w-100'}>*/}
          {/*    <h4>Address</h4>*/}
          {/*    <input type="text" className={'form-control'} value={listingAddress} onChange={(e) => {*/}
          {/*      setListingAddress(e.target.value);*/}
          {/*      debounceFilterUpdate({...filters, listing_address: e.target.value});*/}
          {/*    }}/>*/}
          {/*  </label>*/}
          {/*</Col>*/}

          {/*<Col md={2}>*/}
          {/*  <label className={'w-100'}>*/}
          {/*    <h4>City</h4>*/}
          {/*    <input type="text" className={'form-control'} value={listingCity} onChange={(e) => {*/}
          {/*      setListingCity(e.target.value);*/}
          {/*      debounceFilterUpdate({...filters, listing_city: e.target.value});*/}
          {/*    }}/>*/}
          {/*  </label>*/}
          {/*</Col>*/}

          {/*<Col md={2}>*/}
          {/*  <label className={'w-100'}>*/}
          {/*    <h4>State</h4>*/}
          {/*    <input type="text" className={'form-control'} value={listingState} onChange={(e) => {*/}
          {/*      setListingState(e.target.value);*/}
          {/*      debounceFilterUpdate({...filters, listing_state: e.target.value});*/}
          {/*    }}/>*/}
          {/*  </label>*/}
          {/*</Col>*/}

          <Col md={3}>
            <label className={'w-100'}>
              <h4>Ordered Date</h4>
              <InputGroup>
                <InputGroupText>From</InputGroupText>
                <Input type={'date'} className={'form-control'} value={orderStartDate} onChange={(e) => {
                  setOrderStartDate(e.target.value);
                  debounceFilterUpdate({...filters, order_start_date: e.target.value});
                }}/>
                <InputGroupText>To</InputGroupText>
                <Input type={'date'} className={'form-control'} value={orderEndDate} onChange={(e) => {
                  setOrderEndDate(e.target.value);
                  debounceFilterUpdate({...filters, order_end_date: e.target.value});
                }}/>
              </InputGroup>
            </label>
          </Col>
        </Row>
      </div>

    );
  }

  const dispatch: Dispatch<any> = useDispatch();
  const navigate = useNavigate();
  const handleViewMediaClick = async (listing_id: any) => {
    await  dispatch(getPhotosList(listing_id));
    await dispatch(getAppointmentDetail(listing_id));
    navigate(`/admin/listings/manage-listing/${listing_id}`);
  };

  const tableColumns = () => {
    return [
      { Header: 'id', accessor: "id" },
      { Header: 'Ordered Date', accessor: 'order_date'},
      { Header: 'Address', accessor: 'address' },
      { Header: 'Customer', accessor: 'customer_name'},
      { Header: 'Billing Status', accessor: 'billing_status' },
      { Header: '', accessor: 'action', disableSortBy: true, Cell: (props) => {
        const rowIdx = props.row.values.id;
        const isSub = props.row.values.is_suborder;
        const originalOrder = props.row.values.original_order;
        const listingId = isSub ? originalOrder : rowIdx;

        if (listingId) {
          return (
            <div>
              <CustomButton onClick={() => handleViewMediaClick(listingId)}>Manage Listing</CustomButton>
            </div>
          )
        } else {
          return (<div></div>)
        }

        }},
      { Header: 'original order', accessor: 'original_order', show: false},
      { Header: 'is sub', accessor: 'is_suborder', show: false}
    ]
  }

  return (
    <div>
      {getFilters()}

      {loading ? <p>Loading...</p> : error ? <p>Error: {error}</p> : (
        <Row className={'rl-admin-table'}>
          <Col className={'rl-table-input'}>
            <CustomTable columns={tableColumns()} data={tableData} isLoading={loading} manualPagination={false} />
          </Col>
        </Row>
      )}

    </div>

  );
}

export default ListingTable;