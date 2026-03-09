import React, { Dispatch, useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// redux
import { useDispatch, useSelector } from "react-redux";
import { selectCurrentUserRole } from "../../../redux/auth/auth.selectors";
import {
  deleteDiscount,
  getDiscountById,
  resetDiscountState,
} from "../../../redux/discount/discount.action";
import { RootState } from "../../../redux/store";
import DiscountCodeService from "../../../api/discount.service";
// models
import { DiscountCodeModel } from "../../models/DiscountCode";
import { PaginationModel } from "../../../shared/model/Pagination";
import { FilterModel } from "../../../shared/model/FilterModel";
// ui
import Title from "../../../shared/components/Title/Title";
import CustomButton from "../../../shared/components/Button/CustomButton";
import SearchComponent from "../../../shared/components/Search/Search";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import CustomTable from "../../../shared/components/Table/CustomTable";
import { ButtonGroup, Col, Container, Form, Modal, Row } from "react-bootstrap";
import { Percent, Search, PencilFill, X } from "react-bootstrap-icons";
import NACell from "../../../shared/components/Table/Cell/NACell";
import PriceCell from "../../../shared/components/Table/Cell/PriceCell";
import TabView from "../../../shared/components/Tab/TabView";
import DiscountPlans from "./DiscountPlans";
import DiscountServiceVariantView from "./DiscountServiceVarinatView";
import { DateRangePicker } from 'rsuite';
import 'rsuite/dist/rsuite.css';
import { debounce, now } from "lodash";
import { Checkbox } from "@mui/material";
import { preProcessFile } from "typescript";
import { toast } from "react-toastify";

interface DiscountCodeListProps { }

const DiscountCodeList: React.FunctionComponent<DiscountCodeListProps> = () => {
  // state
  const dispatch: Dispatch<any> = useDispatch();
  const adminRole = useSelector(selectCurrentUserRole);

  const selectedDiscountCode: DiscountCodeModel = useSelector(
    (state: RootState) => state.discount.selectedDiscount
  );
  const discountList: DiscountCodeModel[] = useSelector(
    (state: RootState) => state.discount.discountList
  );

  // navigate
  let navigate = useNavigate();
  // react-table
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(100);
  const [pageData, setPageData] = React.useState({
    rowData: [],
    isLoading: true,
    totalPages: 0,
    totalRows: 0,
  });
  // tab
  const [show, setShow] = React.useState(true);
  const [index, setIndex] = React.useState<number>(0);
  const [checkedState, setCheckedState] = useState(new Array(pageData.rowData.length).fill(false));

  // table search
  const [discountCodeSearchParamData, setDiscountCodeSearchParamData] =
    React.useState("");

  // see list
  const [showSeeListModal, setShowSeeListModal] = React.useState(false);
  const [showQtyMOdal, setShowQtyModal] = React.useState(false);
  const [selectedDate, setSelectedDate] = React.useState<{
    startDate: number;
    endDate: number;
  }>({ startDate: null, endDate: null });
  const [ids, setIds] = useState([]);


  const toggleModalSeeList = React.useCallback(() => {
    setShowSeeListModal((v) => !v);
  }, []);
  const qtyModalList = React.useCallback(() => {
    setShowQtyModal((v) => !v);
  }, []);
  // discount_code Delete Confirmation
  const [showDiscountCodeDeleteModal, setShowDiscountCodeDeleteModal] =
    React.useState(false);
  const toggleModalDiscountCodeDelete = React.useCallback(() => {
    setShowDiscountCodeDeleteModal((v) => !v);
  }, []);

  const handleDiscountCodeEdit = (discountCodeId: number) => {
    dispatch(resetDiscountState());
    navigate(`/admin/discount-codes/manage-discount-code/${discountCodeId}`);
  };

  const handleQuantity = (discountCodeId: number) => {

    navigate(`/admin/discount-codes/manage-discount-code/view/${discountCodeId}`);
  };
  const handleDiscountCodeDelete = async (discountId: number) => {
    await dispatch(getDiscountById(discountId));
    toggleModalDiscountCodeDelete();
  };

  const deleteDiscountCodeHandler = async () => {
    await dispatch(deleteDiscount(selectedDiscountCode.id));
    setTimeout(() => toggleModalDiscountCodeDelete(), 500);
  };

  const handleChange = (e, value) => {
    const updatedCheckedState = checkedState.map((item, idx) =>
      idx === value.id ? !item : item
    );
    if (e.target.checked) {
      setIds((prevIds) => [...prevIds, value.id]);
    } else {
      setIds((prevIds) => prevIds.filter((id) => id !== value.id));
    }
    setCheckedState(updatedCheckedState);
  }

  const [columns] = React.useState([
    {
      Header: "Export CSV ",
      accessor: "checkbox",
      Cell: (props) => {
        const rowIdx = props.row.values;
        return (
          <Checkbox
            checked={checkedState[rowIdx.id]}
            onChange={(e) => handleChange(e, rowIdx)}
          />
        );
      },
    },
    {
      Header: " Discount Code ID",
      accessor: "id",
      show: false,
    },
    {
      Header: "Market ID",
      accessor: "market_id",
      show: false,
    },
    {
      Header: "Common Discount",
      accessor: "is_common",
      show: false,
    },
    {
      Header: " Agent",
      accessor: "agent",
      Cell: NACell,
    },
    {
      Header: "Brokerage",
      accessor: "brokerage",
      Cell: NACell,
    },
    {
      Header: "Title Company",
      accessor: "title_company",
      Cell: NACell,
    },
    {
      Header: "Discount Code",
      accessor: "code",
    },
    {
      Header: "Discount Price",
      accessor: "discounted_price",
      Cell: PriceCell,
    },
    {
      Header: "Invoice Discount",
      accessor: "invoice_discount_amount",
      Cell: PriceCell,
    },
    {
      Header: "Services",
      accessor: "services",
      Cell: (props) => {
        const rowIdx = props.row.values;
        const is_common = props.row.values.is_common;

        return (
          <>
            {is_common === 0 ? (
              <span>General</span>
            ) : (
              <div className="rl-table-icon rl-table-seelist">
                <span className="text-muted">
                  <ButtonGroup>
                    <CustomButton onClick={() => handleServiceList(rowIdx.id)}>
                      See List
                    </CustomButton>
                  </ButtonGroup>
                </span>
              </div>
            )}
          </>
        );
      },
      flex: 1,
    },
    {
      Header: "Qty",
      accessor: "quantity",
      Cell: (props) => {
        const rowIdx = props.row.values;
        const is_common = props.row.values.is_common;

        return (
          <>
            <div className="rl-table-icon rl-table-seelist">
              <span className="text-muted">
                <ButtonGroup>
                  <CustomButton
                    onClick={() => handleQuantity(rowIdx.id)}>
                    {rowIdx.quantity}
                  </CustomButton>
                </ButtonGroup>
              </span>
            </div>


          </>
        );
      },
    }
    ,
    {
      Header: adminRole !== "admin" ? "Edit / Delete" : "",
      accessor: "actions",
      disableSortBy: true,
      Cell: (props) => {
        const rowIdx = props.row.values;
        return (
          <>
            {adminRole !== "admin" ? (
              <div className="rl-table-icon">
                <span className="text-muted">
                  <ButtonGroup>
                    <CustomButton
                      icon={<PencilFill className="mx-2" />}
                      onClick={() => handleDiscountCodeEdit(rowIdx.id)}
                    ></CustomButton>
                    <CustomButton
                      className="rl-delete-icon"
                      icon={<X className="mx-2" />}
                      // icon={<TrashFill className="mx-2" />}
                      onClick={() => handleDiscountCodeDelete(rowIdx.id)}
                    ></CustomButton>
                  </ButtonGroup>
                </span>
              </div>
            ) : null}
          </>
        );
      },
      flex: 1,
    },
  ]);

  const getListingList = async (ids) => {
    const paginationDetails = {
      page: currentPage,
      limit: rowsPerPage,
    };
    const filterModel = {
      paginationDetails,
      searchParams: '',
      filterObj: { date: selectedDate },
    };

    try {
      const response = await DiscountCodeService.getListingListByCode(ids, filterModel);
      return response?.listing;
    } catch (error) {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        error.message ||
        error.toString();
      console.error(message);
      throw new Error(message);
    }
  };

  const downloadFile = ({ data, fileName, fileType }) => {
    setPageData((prev) => ({
      ...prev,
      isLoading: false,
    }));
    setIds([]);
    const blob = new Blob([data], { type: fileType });
    const a = document.createElement('a');
    a.download = fileName;
    a.href = window.URL.createObjectURL(blob);
    const clickEvt = new MouseEvent('click', {
      view: window,
      bubbles: true,
      cancelable: true,
    });
    a.dispatchEvent(clickEvt);
    a.remove();
  };

  const exportToCsv = async (e) => {
    e.preventDefault();
    setPageData((prev) => ({
      ...prev,
      isLoading: true,
    }));
    const ids = pageData.rowData.map((item) => item.id);

    try {
      const response = await getListingList(ids);

      let headers = ['Id,Name,Address,Order Total, Order Date,Coupon Code,Billing Status'];
      let usersCsv = response.reduce((acc, user) => {
        const { id, customer_name, address, order_total, order_date, coupon_code, billing_status } = user;
        acc.push([id, customer_name, address, order_total, order_date, coupon_code, billing_status].join(','));
        return acc;
      }, []);

      downloadFile({
        data: [...headers, ...usersCsv].join('\n'),
        fileName: `${now()}_users.csv`,
        fileType: 'text/csv',
      });
    } catch (error) {
      console.error('Error fetching the listing list:', error);
    }
  };


  const selectDownloads = async (e) => {
    e.preventDefault();
    if(ids.length <= 0){
      toast.warning(
        "Please Select at least one discount code", { autoClose: 1500 }
    );
    return false;
    }
    setPageData((prev) => ({
      ...prev,
      isLoading: true,
    }));
    try {
      const listing = await getListingList(ids);

      let headers = ['Id,Name,Address,Order Total, Order Date,Coupon Code,Billing Status'];
      let usersCsv = listing.reduce((acc, user) => {
        const { id, customer_name, address, order_total, order_date, coupon_code, billing_status } = user;
        acc.push([id, customer_name, address, order_total, order_date, coupon_code, billing_status].join(','));
        return acc;
      }, []);

      downloadFile({
        data: [...headers, ...usersCsv].join('\n'),
        fileName: `${now()}_users.csv`,
        fileType: 'text/csv',
      });

      setCheckedState(new Array(pageData.rowData.length).fill(false));
    } catch (error) {
      console.error('Error fetching the listing list:', error);
    }
  };


  const formatRowData = (rawData, quantity) => {
    if (rawData) {
      const data =
        rawData &&
        rawData.map((discountCodeData, index) => {
          return {
            id: discountCodeData.id,
            agent:
              discountCodeData.customer?.first_name == undefined
                ? ""
                : discountCodeData.customer?.first_name +
                " " +
                discountCodeData.customer?.last_name,
            brokerage: discountCodeData.brokerage?.name,
            title_company: discountCodeData.titleCompany?.name,
            code: discountCodeData.code,
            discounted_price: discountCodeData.amount,
            is_common: discountCodeData.is_common,
            market_id: discountCodeData.market_id,
            quantity: quantity[discountCodeData.code.toUpperCase()] || 0,
            invoice_discount_amount: discountCodeData.has_invoice_discount ? discountCodeData.invoice_discount_amount : null
          };
        });

      return data;
    }
  };

  const fetchDiscountCodes = useCallback(
    debounce((paginationDetails, searchParams, selectedDate) => {

      const filterModel = {
        paginationDetails,
        searchParams,
        filterObj: { date: selectedDate },
      };

      DiscountCodeService.getDiscountCodesList(filterModel).then(
        (response) => {
          setPageData({
            isLoading: false,
            rowData: formatRowData(response.discountCodeList, response.qty),
            totalPages: response.paginationDetails.totalPages,
            totalRows: response.paginationDetails.totalCount,
          });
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
    [] // Dependencies of the debounce
  );
  React.useEffect(() => {
    // updateCurrentPage()
    setPageData((prevState) => ({
      ...prevState,
      rowData: [],
      isLoading: true,
    }));

    const paginationDetails: PaginationModel = {
      page: currentPage,
      limit: rowsPerPage,
    };
    fetchDiscountCodes(paginationDetails, discountCodeSearchParamData, selectedDate);
    // Cleanup function to cancel debounce on unmount
    return () => {
      fetchDiscountCodes.cancel();
    };
  }, [currentPage, dispatch, discountCodeSearchParamData, discountList, selectedDate]);

  const handleServiceList = async (discountId: number) => {
    await dispatch(resetDiscountState());
    await dispatch(getDiscountById(discountId));
    toggleModalSeeList();
  };

  // discount-code search
  const discountCodeSearch = (e: any) => {
    setDiscountCodeSearchParamData(e.target.value);
    setCurrentPage(1);
  };
  const DateFormat = React.useCallback((dateString: any) => {
    const date = new Date(dateString);
    date.setDate(date.getDate() + 1);
    const timestampInMilliseconds = date.getTime();
    const timestampInSeconds = Math.floor(timestampInMilliseconds / 1000);
    return timestampInSeconds;

  }, []);
  const handleDateChange = (date: any) => {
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

  useEffect(() => {
    if (selectedDate) {
      const serializedDateObject = JSON.stringify(selectedDate);
      localStorage.setItem('dateRange', serializedDateObject);
    } else {
      localStorage.removeItem('dateRange');
    }

  }, [handleDateChange])
  return (
    <Container fluid>
      <Title className="admin-subtitle rl-admin-heading" icon={<Percent />}>
        <span className="rl-admim-title rl-page-title"> Discount Code</span>
      </Title>
      <div className="rl-common-content">
        <Row className="rl-table-header mb-4">
          <Col md="auto" className="flex_center">
            <h1>List of Discount Code(s)</h1>
          </Col>
          <Col md={3} lg={3} className="rl-table-search" >
            <DateRangePicker

              placeholder="Date Range filter"
              style={{ width: 300 }}
              onChange={handleDateChange}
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
          {adminRole !== "admin" && (
            <Col md="auto" className="text-end">
              <CustomButton
                className="rl-btn-primary"
                onClick={() =>
                  navigate(`/admin/discount-codes/manage-discount-code/0`)
                }
              >
                Create Discount Code
              </CustomButton>
            </Col>
          )}

        </Row>
        <Row className="rl-table-header mb-4">
          <Col md="auto" className="text-end">
            <CustomButton
              className="rl-btn-primary"
              onClick={selectDownloads}
            >
              Download
            </CustomButton>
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
              getSelectedPage={setCurrentPage}
              totalRows={pageData.totalRows}
              rowsPerPage={rowsPerPage}
              currentPage={currentPage}
            />
          </Col>
        </Row>
      </div>
      {/* see list modal */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showSeeListModal}
        close={toggleModalSeeList}
        footer={false}
        header={true}
        headerTitle=""
        size="lg"
      >
        <Modal.Body className="reset-password">
          <Title className="modal-title rl-discountcode-text">
            Discount Code{" "}
            <span style={{ color: "blue" }}>{selectedDiscountCode.code}</span>
          </Title>
          <div className="mt-5 rl-tab-block">
            <TabView
              selectedTab={index}
              type="admin-discount"
              getTabIndex={setIndex}
              tabs={[
                {
                  show,
                  label: "packages",
                  children: (
                    <DiscountPlans
                      editable={false}
                      agent_id={selectedDiscountCode.customer_id}
                    />
                  ),
                },
                {
                  show: show,
                  label: "services",
                  children: <DiscountServiceVariantView />,
                },
              ]}
            />
          </div>
        </Modal.Body>
      </CustomModal>

      <CustomModal
        showConfirmCallToAction={true}
        show={showQtyMOdal}
        close={qtyModalList}
        footer={false}
        header={true}
        headerTitle=""
        size="lg"
      >
        <Modal.Body className="reset-password">
          <Title className="modal-title rl-discountcode-text">

            <span style={{ color: "blue" }}>Qty</span>
          </Title>

        </Modal.Body>
      </CustomModal>
      {/* delete confirmation */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showDiscountCodeDeleteModal}
        close={toggleModalDiscountCodeDelete}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle="Confirm Delete"
        size="sm"
      >
        <Modal.Body className="reset-password">
          <Form className="form">
            <Row>
              <span>Are you sure you want to delete this record?</span>
            </Row>
            <ButtonGroup className="my-3 mb-4 mt-4 rl-modal-btn">
              <CustomButton
                onClick={deleteDiscountCodeHandler}
                className="btn btn-primary mx-2 rl-btn-primary"
              >
                Delete
              </CustomButton>
              <CustomButton
                className="btn btn-cancel mx-2 rl-btn-secondary"
                onClick={toggleModalDiscountCodeDelete}
              >
                Cancel
              </CustomButton>
            </ButtonGroup>
          </Form>
        </Modal.Body>
      </CustomModal>
    </Container>
  );
};

export default DiscountCodeList;
