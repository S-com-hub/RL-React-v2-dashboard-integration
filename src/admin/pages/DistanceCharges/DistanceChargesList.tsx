import React, { Dispatch } from "react";
//router

// hook forms
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast } from "react-toastify";
import {
  DistanceChargesSchema,
  FormDistanceCharges,
} from "./DistanceChargesSchema";

//models
//ui
import { ButtonGroup, Col, Container, Form, Modal, Row } from "react-bootstrap";
import { GeoAltFill, Search, X } from "react-bootstrap-icons";
import Title from "../../../shared/components/Title/Title";
import CustomButton from "../../../shared/components/Button/CustomButton";
import SearchComponent from "../../../shared/components/Search/Search";
import CustomTable from "../../../shared/components/Table/CustomTable";
import {
  createMarketListFromCSV,
  deleteZipCode,
  getMarketList,
  updateZipCode,
} from "../../../redux/market/market.actions";
import { useDispatch, useSelector } from "react-redux";
import { PaginationModel } from "../../../shared/model/Pagination";
import { FilterModel } from "../../../shared/model/FilterModel";
import MarketService from "../../../api/market.service";

import { transformNameAndIdToOption } from "../../../utils/DropdownOptions";
import { RootState } from "../../../redux/store";
import { MarketModel } from "../../../shared/model/Market";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import { ExportToCsv } from "export-to-csv";
import { csvFileToArray } from "../../../utils/FileReader";

import { useNavigate } from "react-router-dom";
import PriceCell from "../../../shared/components/Table/Cell/PriceCell";
import { FormInputRadio } from "../../../shared/components/FormComponents/FormInputRadio";
import { onBehalfTypesOptionsDistanceCharge } from "../../../constants/Consts";
import { FormInputAsyncSelect } from "../../../shared/components/FormComponents/FormInputAsyncSelect";
import { selectCurrentUserRole } from "../../../redux/auth/auth.selectors";
import { toggleRequestStatus } from "../../../redux/status/status.actions";
import CSVFileValidator from "csv-file-validator";
interface DistanceChargesListProps {}

const DistanceChargesList: React.FunctionComponent<
  DistanceChargesListProps
> = () => {
  // navigate
  let navigate = useNavigate();
  const dispatch: Dispatch<any> = useDispatch();

  const marketList: MarketModel[] = useSelector(
    (state: RootState) => state.market.marketList
  );
  const distanceChargeAPIStatus: boolean = useSelector(
    (state: RootState) => state.status.successStatus
  );
  const adminRole = useSelector(selectCurrentUserRole);

  // hook form
  const methods = useForm<FormDistanceCharges>({
    resolver: yupResolver(DistanceChargesSchema),
  });
  const { handleSubmit, control, getValues, setValue } = methods;

  const w_market = useWatch({
    control,
    name: "market",
  });

  React.useEffect(() => {
    if (w_market) {
      setMarketId(+w_market);
    } else {
      setMarketId(null);
      setValue("onBehalf", null);
      setSelectedBehalf(null);
      setValue("brokerage", null);
      setValue("agent", null);
    }
  }, [w_market]);
  React.useEffect(() => {
    if (adminRole == "admin") {
      setDisable(true);
    } else {
      setDisable(false);
    }
  }, []);

  const w_broker = useWatch({
    control,
    name: "brokerage",
  });
  const w_agent = useWatch({
    control,
    name: "agent",
  });
  React.useEffect(() => {
    if (w_agent) {
      setAgentId(+w_agent.value);
    } else {
      setAgentId(null);
      setValue("agent", null);
    }
  }, [w_agent]);
  React.useEffect(() => {
    if (w_broker) {
      setBrokerageId(+w_broker.value);
      setAgentId(null);
      let behalf = getValues("onBehalf");
      if (behalf === "agent") {
        setSelectedBehalf("brokerage");
        setValue("onBehalf", "brokerage");
        setTimeout(() => setSelectedBehalf("agent"), 1);
        setTimeout(() => setValue("onBehalf", "agent"), 1);
      }
      setValue("agent", null);
    } else {
      setBrokerageId(null);
      setValue("agent", null);
      let behalf = getValues("onBehalf");
      if (behalf === "agent") {
        setSelectedBehalf("brokerage");
        setValue("onBehalf", "brokerage");
        setTimeout(() => setSelectedBehalf("agent"), 1);
        setTimeout(() => setValue("onBehalf", "agent"), 1);
      }
    }
  }, [w_broker]);

  //  useState
  const [file, setFile] = React.useState();
  const [disable, setDisable] = React.useState<boolean>(false);
  let array = [];
  // const [array, setArray] = React.useState([]);
  const [deleteZipCodeId, setDeleteZipCodeId] = React.useState(0);
  const [showAddMarketModal, setShowAddMarketModal] = React.useState(false);
  const [showZipCodeDeleteModal, setShowZipCodeDeleteModal] =
    React.useState(false);
  const [showPriceChangeModal, setShowPriceChangeModal] = React.useState(false);
  const [zipCodeSearchParamData, setZipCodeSearchParamData] =
    React.useState("");
  const [marketOptions, setMarketOptions] = React.useState<any>([]);
  const [selectedBehalf, setSelectedBehalf] = React.useState(null);
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [index, setIndex] = React.useState<number>(1);
  const [toggleStatusIndex, setToggleStatusIndex] = React.useState<number>(1);
  const [rowIndexData, setrowIndexData] = React.useState({
    price_modifier: 0,
    zip_code: "",
    market: "",
  });
  const [price, setPrice] = React.useState<number>(1);
  const [rowsPerPage] = React.useState<number>(100);
  const [brokerAgentOptions, setBrokerAgentOptions] = React.useState<any>([]);
  const [agentOptions, setAgentOptions] = React.useState<any>([]);
  const [brokerageId, setBrokerageId] = React.useState<number>(null);
  const [agentId, setAgentId] = React.useState<number>(null);
  const [marketId, setMarketId] = React.useState<number>(null);
  const [valid, setValid] = React.useState<boolean>(false);

  // CSV Validations

  const requiredError = (headerName, rowNumber, columnNumber) => {
    return `${headerName} is required in the ${rowNumber} row / ${columnNumber} column`;
  };

  const validateError = (headerName, rowNumber, columnNumber) => {
    return `${headerName} is not valid in the ${rowNumber} row / ${columnNumber} column`;
  };

  const uniqueError = (headerName, rowNumber) => {
    return `${headerName} is not unique at the ${rowNumber} row`;
  };

  const CSVConfig = {
    headers: [
      { name: "market", inputName: "market", required: true, requiredError },
      {
        name: "zipcode",
        inputName: "zipcode",
        required: true,
        requiredError,
      },
      {
        name: "price",
        inputName: "price",
        required: true,
        requiredError,
        // optional: true,
      },
      {
        name: "count",
        inputName: "count",
      },
    ],
    isColumnIndexAlphabetic: true,
  };

  const [pageData, setPageData] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });
  const zipCodeSearch = (e) => {
    setCurrentPage(1);
    setZipCodeSearchParamData(e.target.value);
  };

  const fileReader = new FileReader();
  var data = [
    {
      market: "",
      zipcode: 0,
      price: 0,
      count: 0,
    },
  ];
  const downloadCSVoptions = {
    fieldSeparator: ",",
    quoteStrings: '"',
    decimalSeparator: ".",
    showLabels: true,
    showTitle: false,
    useTextFile: false,
    useBom: true,
    useKeysAsHeaders: true,
    headers: ["market", "zipcode", "price", "count"],
  };
  const handleCSVDownload = () => {
    const csvExporter = new ExportToCsv(downloadCSVoptions);
    csvExporter.generateCsv(data);
  };
  const toggleModalAddMarket = React.useCallback(() => {
    setShowAddMarketModal((v) => !v);
  }, []);
  const toggleModalDeleteZipCode = React.useCallback((id) => {
    setShowZipCodeDeleteModal((v) => !v);
    setDeleteZipCodeId(id);
  }, []);
  const handleDeleteZipCode = () => {
    setIndex(deleteZipCodeId);
    dispatch(deleteZipCode(deleteZipCodeId));
    toggleModalDeleteZipCode(deleteZipCodeId);
  };
  const toggleModalPriceChange = React.useCallback((rowData?, value?) => {
    if (value === null || value === "" || value === " ") {
    } else {
      setShowPriceChangeModal((v) => !v);
      setPrice(value);
      setIndex(rowData && rowData.id);
      setrowIndexData(rowData);
    }
  }, []);
  // on successful create or update
  React.useEffect(() => {
    if (distanceChargeAPIStatus) {
      setIndex(index + 1);
      dispatch(toggleRequestStatus());
    }
  }, [distanceChargeAPIStatus]);
  React.useEffect(() => {
    dispatch(getMarketList());
  }, []);
  React.useEffect(() => {
    if (marketList) {
      const marketOptionsDropDown = transformNameAndIdToOption(marketList);
      setMarketOptions(marketOptionsDropDown);
    }
  }, [marketList]);

  // on behalf option
  const handleOnBelf = (evt: any) => {
    const behalf = evt.target.value;
    const selectedBehalf = (() => {
      switch (behalf) {
        case "brokerage":
          return "brokerage";
        case "agent":
          return "agent";
        default:
          return "";
      }
    })();

    setSelectedBehalf(selectedBehalf);
  };
  const handleMarketChange = () => {
    setValue("onBehalf", null);
    setSelectedBehalf(null);
    setValue("brokerage", null);
    setValue("agent", null);
  };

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
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      filterObj: {
        customerId: agentId,
        brokerageId: brokerageId,
        market: marketId,
        search: zipCodeSearchParamData,
      },
    };
    MarketService.getZipCodeList(filterModel).then(
      (response) => {
        setPageData({
          isLoading: false,
          rowData: formatRowData(response.zipCodeList, filterModel.filterObj),
          totalPages:
            response.paginationDetails.totalPages &&
            response.paginationDetails.totalPages,
          totalRows:
            response.paginationDetails.totalCount &&
            response.paginationDetails.totalCount,
        });
        // toast.success(toTitleCase("Admin List Fetched Successfully!"));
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
    console.log(
      "%cAdminDashboard.tsx line:231 filterModel",
      "color: #007acc;",
      filterModel
    );
  }, [
    currentPage,
    dispatch,
    zipCodeSearchParamData,
    marketId,
    agentId,
    brokerageId,
    index,
  ]);
  // useEffects
  const formatRowData = (rawData, filterObj) => {
    if (rawData) {
      const data = rawData.map((zipCodeData, index) => {
        return {
          id: zipCodeData.id,
          market: zipCodeData.markets && zipCodeData.markets.name,
          price_modifier:priceModifierDataByAssignee(zipCodeData, filterObj),
          zip_code: zipCodeData.zip_code,
        };
      });

      return data;
    }
  };

  const priceModifierDataByAssignee = ( zipCodeData, filterOption) => {
    let priceModifier=0;
    let zipcodePrice= undefined;

    if (filterOption.customerId) {
      if(zipCodeData.pricing_zip_code_customer && zipCodeData.pricing_zip_code_customer.length > 0){
        zipcodePrice = zipCodeData.pricing_zip_code_customer.find(
          (zip_code_customer) => zip_code_customer.customer_id == filterOption.customerId
        );
       
      }
     
    }else if(filterOption.brokerageId){
      if(zipCodeData.pricing_zip_code_brokerage&&zipCodeData.pricing_zip_code_brokerage.length > 0){
        zipcodePrice = zipCodeData.pricing_zip_code_brokerage.find(
          (zip_code_brokerage) => zip_code_brokerage.brokerage_id == filterOption.brokerageId
        );
      }
    }

    if(zipcodePrice){
      priceModifier= zipcodePrice.price
    }else{
      priceModifier= zipCodeData.price_modifier
    }

    return priceModifier;
  };


  const handleUserKeyPress = (e: any) => {
    if (e.code === "NumpadSubtract" || e.code === "Minus") {
      e.preventDefault();
    }
    if (e.code === "NumpadDecimal" || e.code === "Period") {
      e.preventDefault();
    }
    if (e.code === "KeyE") {
      e.preventDefault();
    }
  };
  const handleNewPriceOnblur = async () => {
    let updateZipCodeData = {
      customerId: agentId,
      brokerageId: brokerageId,
      price: price,
    };
    await dispatch(updateZipCode(index, updateZipCodeData));
    await loadDistanceChargeList();
    toggleModalPriceChange();
  };
  const loadDistanceChargeList = async () => {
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
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      filterObj: {
        customerId: agentId,
        brokerageId: brokerageId,
        market: marketId,
        search: zipCodeSearchParamData,
      },
    };
    MarketService.getZipCodeList(filterModel).then(
      (response) => {
        setPageData({
          isLoading: false,
          rowData: formatRowData(response.zipCodeList, filterModel.filterObj),
          totalPages:
            response.paginationDetails.totalPages &&
            response.paginationDetails.totalPages,
          totalRows:
            response.paginationDetails.totalCount &&
            response.paginationDetails.totalCount,
        });
        // toast.success(toTitleCase("Admin List Fetched Successfully!"));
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
  };
  React.useEffect(() => {
    loadDistanceChargeList();
  }, [
    currentPage,
    zipCodeSearchParamData,
    marketId,
    agentId,
    brokerageId,
    index,
  ]);
  const columns = React.useMemo(
    () => [
      {
        Header: " id",
        accessor: "id",
        show: false,
      },
      {
        Header: "Market",
        accessor: "market",
        width: "auto",
      },
      {
        Header: "Zip Code",
        accessor: "zip_code",
        width: "auto",
      },
      {
        Header: "Current Price",
        accessor: "price_modifier",
        width: "auto",
        Cell: PriceCell,
      },
      {
        Header: adminRole !== "admin" ? "New Price" : "",
        className: "rl-new-price",
        accessor: "new_price",
        Cell: (props) => {
          const rowIdx = props.row.values;
          return adminRole !== "admin" ? (
            <div className="rl-table-icon rl-table-input">
              <input
                disabled={disable}
                className="col-2"
                type="number"
                onKeyPress={handleUserKeyPress}
                onBlur={(e) => toggleModalPriceChange(rowIdx, e.target.value)}
              />
            </div>
          ) : null;
        },
        flex: 1,
      },
      {
        Header: adminRole !== "admin" ? " Delete" : "",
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
                        className="rl-delete-icon"
                        icon={<X className="mx-2" />}
                        onClick={() => toggleModalDeleteZipCode(rowIdx.id)}
                      ></CustomButton>
                    </ButtonGroup>
                  </span>
                </div>
              ) : null}
            </>
          );
        },
        width: "auto",
      },
    ],
    []
  );
  //file reader submit
  const handleOnChange = (e: any) => {
    CSVFileValidator(e.target.files[0], CSVConfig).then((csvData) => {
      if (csvData.inValidData.length > 0) {
        setValid(false);
      } else {
        setValid(true);
      }
      csvData.inValidData.forEach((item) => {
        toast.warning(item.message, { autoClose: false });
        toggleModalAddMarket();
      });
      setFile(e.target.files[0]);
    });
  };
  const handleOnSubmit = async (e: any) => {
    toast.dismiss();
    let paramsData = {
      brokerageId: brokerageId + "",
      agentId: agentId + "",
    };
    if (brokerageId == null) {
      paramsData.brokerageId = "";
    }
    if (agentId == null) {
      paramsData.agentId = "";
    }

    e.preventDefault();

    // Papa.parse(file, {
    //   header: true,
    //   skipEmptyLines: true,
    //   complete: function (results) {
    //     console.log(results.data);
    //   },
    // });
    if (file && valid) {
      fileReader.readAsText(file);
      fileReader.onload = async (event) => {
        array = await csvFileToArray(event.target.result);
        await dispatch(createMarketListFromCSV(array, paramsData));
        // setArray(csvFileToArray(event.target.result));
        toggleModalAddMarket();
      };
    }
  };
  return (
    <Container fluid>
      <Form>
        <Title
          className="admin-subtitle rl-admin-heading"
          icon={<GeoAltFill />}
        >
          <span className="rl-admim-title rl-page-title">Distance Charge</span>
        </Title>
        <div className="rl-common-content col-5">
          <Row>
            <Col
              md={4}
              lg={4}
              className="form-group rl-dropdown-content rl-select-noinput"
            >
              <FormInputDropdown
                placeholder="Assign Market"
                name="market"
                control={control}
                label="Select Market"
                options={marketOptions}
                setValue={setValue}
                customOnChange={handleMarketChange}
              />
            </Col>
          </Row>
          <Row>
            <Col md={12}>
              <Row>
                <Col className="form-group rl-radiobutton-list rl-radio-content">
                  <FormInputRadio
                    name="onBehalf"
                    control={control}
                    options={onBehalfTypesOptionsDistanceCharge}
                    onChange={(event) => handleOnBelf(event)}
                  />
                </Col>
              </Row>
            </Col>
            <Col md={12}>
              <Row className="rl-dropdown-content">
                {selectedBehalf === "brokerage" ||
                selectedBehalf === "agent" ? (
                  <Col className="form-group rl-dropdown-content rl-dropdown-option mb-3">
                    <FormInputAsyncSelect
                      label="Brokerage"
                      name="brokerage"
                      control={control}
                      filter={{ marketId: marketId }}
                      type="brokerage"
                    />
                  </Col>
                ) : null}
                {selectedBehalf === "agent" ? (
                  <Col className="form-group rl-dropdown-content rl-dropdown-option mb-3">
                    <FormInputAsyncSelect
                      label="Agent"
                      name="agent"
                      control={control}
                      filter={{ brokerageId: brokerageId, marketId: marketId }}
                      type="agent"
                    />
                  </Col>
                ) : null}
              </Row>
            </Col>
          </Row>
        </div>
        <div className="rl-common-content mt-5">
          <Row className="rl-table-header">
            <Col md="auto" className="flex_center">
              <h1>List of Distance Charges</h1>
            </Col>
            <Col md={3} lg={3} className="rl-table-search">
              <SearchComponent
                placeholder="Search Distance Charge"
                label="distance_charges_search"
                end_icon={<Search />}
                onSearchComponent={zipCodeSearch}
              />
            </Col>
            {adminRole !== "admin" && (
              <Col md="auto" className="text-end">
                <CustomButton
                  className="rl-btn-primary"
                  // icon={<Plus className="mx-0" />}
                  onClick={toggleModalAddMarket}
                >
                  Create Distance Charge
                </CustomButton>
              </Col>
            )}
          </Row>
          <Row className="rl-admin-table rl-custom-pagination">
            <Col className="mt-4">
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
        <Row></Row>
      </Form>

      <CustomModal
        showConfirmCallToAction={true}
        show={showAddMarketModal}
        close={toggleModalAddMarket}
        footer={false}
        header={true}
        className="rl-custom-modal"
        headerTitle="ADD MARKET"
        size="xs"
      >
        <Modal.Body className="reset-password rl-modal rl-template-modal">
          {/* <Title className="modal-title mt-1">ADD MARKET</Title> */}
          <Form className="form" autoComplete="off">
            <Row className="mb-4 mt-4">
              <Col md={7}>
                <input
                  type="file"
                  name="marketData"
                  accept=".csv"
                  className="form-control"
                  id={"csvFileInput"}
                  onChange={handleOnChange}
                />
              </Col>
              <Col md={5} className="text-end">
                <CustomButton
                  type="button"
                  onClick={() => handleCSVDownload()}
                  className="btn rl-btn-primary"
                >
                  Download Template
                </CustomButton>
              </Col>
            </Row>
            <Row>
              <Col className="mb-4 mt-4 rl-modal-btn">
                <CustomButton
                  disabled={!valid}
                  type="submit"
                  className="mx-2 rl-btn-primary"
                  onClick={(e) => {
                    handleOnSubmit(e);
                  }}
                >
                  Create
                </CustomButton>
                <CustomButton
                  className="rl-btn-secondary"
                  onClick={toggleModalAddMarket}
                >
                  Cancel
                </CustomButton>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
      </CustomModal>
      <CustomModal
        showConfirmCallToAction={true}
        show={showPriceChangeModal}
        close={toggleModalPriceChange}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle="Confirm Change Price"
        size="sm"
      >
        <Modal.Body className="reset-password rl-modal rl-template-modal">
          {/* <Title className="modal-title mt-1">ADD MARKET</Title> */}
          <Form className="form" autoComplete="off">
            <Row>
              <span>
                Are you sure you want to change{" "}
                {rowIndexData && rowIndexData.market} with zip code{" "}
                {rowIndexData && rowIndexData.zip_code} from{" "}
                <strong>
                  ${Math.ceil(rowIndexData && rowIndexData.price_modifier)}
                </strong>{" "}
                to <strong>${price}</strong>{" "}
              </span>
            </Row>
            <Row className="mb-4 mt-4 rl-modal-btn">
              <ButtonGroup>
                <CustomButton
                  className="rl-btn-primary"
                  onClick={handleNewPriceOnblur}
                >
                  Confirm
                </CustomButton>
                <CustomButton
                  className="rl-btn-secondary"
                  onClick={toggleModalPriceChange}
                >
                  Cancel
                </CustomButton>
              </ButtonGroup>
            </Row>
            <Row></Row>
          </Form>
        </Modal.Body>
      </CustomModal>
      <CustomModal
        showConfirmCallToAction={true}
        show={showZipCodeDeleteModal}
        close={toggleModalDeleteZipCode}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle="Delete Distance Charge"
        size="sm"
      >
        <Modal.Body className="reset-password">
          {/* <Title className="modal-title mt-1">ADD MARKET</Title> */}
          <Form className="form" autoComplete="off">
            <Row>
              <span>Are you sure you want to delete this record?</span>
            </Row>
            {/* <h4>Are you sure you want to delete this record?</h4> */}

            <ButtonGroup className="my-3 mb-4 mt-4 rl-modal-btn">
              <CustomButton
                className="btn btn-primary mx-2 rl-btn-primary"
                onClick={handleDeleteZipCode}
              >
                Delete
              </CustomButton>
              <CustomButton
                className="btn btn-cancel mx-2 rl-btn-secondary"
                onClick={toggleModalPriceChange}
              >
                Cancel
              </CustomButton>
            </ButtonGroup>
            <Row></Row>
          </Form>
        </Modal.Body>
      </CustomModal>
    </Container>
  );
};

export default DistanceChargesList;
