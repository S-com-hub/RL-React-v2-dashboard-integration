import React, { Dispatch } from "react";
import { ChargeType } from "../../../constants/Consts"
// redux
import { RootState } from "../../../redux/store";
import { useDispatch, useSelector } from "react-redux";
import ProductService from "../../../api/product.service";
import {
  deleteProductCount,
  deleteProductVariant,
  deleteProductVariantTime,
  getProductById, getProductVariantById, getProductVariantTimeById,
} from "../../../redux/product/product.actions";
// modals
import { FilterModel } from "../../../shared/model/FilterModel";
import { AddOnModel } from "../../../shared/model/AddOn";
import { PaginationModel } from "../../../shared/model/Pagination";
// utils
import { formatSqftRange } from "../../../utils/SquareFootRangeFormat";
// ui
import { ButtonGroup, Col, Modal, Row } from "react-bootstrap";
import CustomButton from "../../../shared/components/Button/CustomButton";
import CustomTable from "../../../shared/components/Table/CustomTable";
import PriceCell from "../../../shared/components/Table/Cell/PriceCell";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import ServiceVariant from "./ServiceVariant";
import { PencilFill, X } from "react-bootstrap-icons";
import TabView from "../../../shared/components/Tab/TabView";
import ServiceCount from "./ServiceCount";
import { ConnectingAirportsOutlined } from "@mui/icons-material";

interface ServiceVariantListProps {
  product_id?: number;
}

const ServiceVariantList: React.FunctionComponent<ServiceVariantListProps> = ({
  product_id,
}) => {
  const dispatch: Dispatch<any> = useDispatch();

  const selectedAddon: AddOnModel = useSelector(
    (state: RootState) => state.product.selectedProduct
  );
  // useRef to track current tab index
  const currentTabIndexRef = React.useRef(0);
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(6);
  const [index, setIndex] = React.useState<number>(0);
  const [show, setShow] = React.useState(true);
  const [pageData, setPageData] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });
  const [pageTimeData, setPageTimeData] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });
  const [pageCountData, setPageCountData] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });
  const [variantEdit, setVariantEdit] = React.useState(false);
  const [productVariantId, setProductVariantId] = React.useState<number>(null);
  const [productVariantName, setProductVariantName] = React.useState<string>("");
  // add product variant modal
  const [showServiceVariantModal, setShowServiceVariantModal] = React.useState(false);
  const [showCountModal, setShowCountModal] = React.useState(false);

  const toggleModalServiceVariant = React.useCallback(() => {
    setShowServiceVariantModal((v) => !v);
  }, []);
  const toggleModalCount = React.useCallback(() => {
    setShowCountModal((v) => !v);
  }, []);

  // delete product  modal
  const [showDeleteServiceModal, setShowDeleteServiceModal] =
    React.useState(false);
  const toggleModalDeleteService = React.useCallback(() => {
    setShowDeleteServiceModal((v) => !v);
  }, []);
  React.useEffect(() => {
    currentTabIndexRef.current = index;
  }, [index]);
  const baseColumnsMap = {
    id: {
      Header: "ID",
      accessor: "id",
      show: false,
    },
    product_variant_id: {
      Header: " Product Variant ID",
      accessor: "product_variant_id",
      show: false,
    },
    product_id: {
      Header: " Product ID",
      accessor: "product_id",
      show: false,
    },
    name: {
      Header: " Service Name",
      accessor: "name",
      flex: 1,
    },
    unit: {
      Header: " Unit",
      accessor: "unit",
      flex: 1,
    },
    market: {
      Header: "Market",
      accessor: "market",
      flex: 1,
    },
    price: {
      Header: "Current Price",
      accessor: "price",
      flex: 1,
      Cell: PriceCell,
    },
    actions: {
      show: true,
      Header: "",
      accessor: "actions",
      disableSortBy: true,
      Cell: (props) => {
        const rowIdx = props.row.values;
        return (
          <div className="rl-table-icon">
            <span className="text-muted">
              <ButtonGroup>
                <CustomButton
                  icon={<PencilFill className="mx-2" />}
                  onClick={() => handleVariantEdit(rowIdx.id, rowIdx.name)}
                />
                <CustomButton
                  className="rl-delete-icon"
                  icon={<X className="mx-2" />}
                  onClick={() => handleVariantDelete(rowIdx.id)}
                />
              </ButtonGroup>
            </span>
          </div>
        );
      },
      flex: 1,
    },
    time: {
      Header: "Time",
      accessor: "time",
      flex: 1,
    },
    item_max: {
      Header: " Item Max",
      accessor: "item_max",
      flex: 1,
    },
    item_min: {
      Header: " Item Min",
      accessor: "item_min",
      flex: 1,
    },
  };
  const getColumns = (...accessors) => accessors.map((key) => baseColumnsMap[key]);

  const columns = React.useMemo(() => getColumns(
    'id',
    'name',
    'market',
    'product_variant_id',
    'product_id',
    'unit',
    'price',
    'actions'
  ), []);

  const columnsForVariantTime = React.useMemo(() => getColumns(
    'name',
    'unit',
    'time',
    'product_id',
    'product_variant_id',
    'id',
    'actions'
  ), []);

  const columnsForCount = React.useMemo(() => getColumns(
    'name',
    'unit',
    'item_min',
    'item_max',
    'product_id',
    'product_variant_id',
    'id',
    'actions'
  ), []);

  useProductData(ProductService.getProductVarientListV2, "productsVarientList", setPageData, currentPage, rowsPerPage, product_id, selectedAddon);
  useProductData(ProductService.getProductVarientTimeList, "productsVarientTimeList", setPageTimeData, currentPage, rowsPerPage, product_id, selectedAddon);
  useProductData(ProductService.getProductCountList, "productsCountList", setPageCountData, currentPage, rowsPerPage, product_id, selectedAddon);

  const handleVariantEdit = async (id: number, name: string) => {
    setProductVariantId(id);
    setProductVariantName(name);
    setVariantEdit(true);
    const currentTabIndex = currentTabIndexRef.current;

    if (currentTabIndex === 0) {
      await dispatch(getProductVariantById(id));
    } else if (currentTabIndex === 1) {
      await dispatch(getProductVariantTimeById(id));
    }

    if (currentTabIndex === 2) {
      toggleModalCount();
    } else {
      toggleModalServiceVariant();
    }
  };

  const handleVariantDelete = (id: number) => {
    setProductVariantId(id);
    toggleModalDeleteService();
  };

  const deleteServiceVariantHandler = async () => {
    if (index === 0) {
      await dispatch(deleteProductVariant(productVariantId));
    } else if (index === 1) {
      await dispatch(deleteProductVariantTime(productVariantId));
    } else {
      await dispatch(deleteProductCount(productVariantId));
    }
    await dispatch(getProductById(+product_id));
    setTimeout(() => toggleModalDeleteService(), 100);
  };

  const addVariantHandler = () => {
    setVariantEdit(false);
    toggleModalServiceVariant();
  };
  const addCountHandler = () => {
    setVariantEdit(false);
    toggleModalCount();
  };
  const handleTabChange = (newIndex: number) => {
    setIndex(newIndex);
    currentTabIndexRef.current = newIndex;
  };

  return (
    <div className="mt-4">
      <div className="rl-common-content rl-admin-form-bg">
        <Row>
          <Col md={12} className="custom-form-bg">
            <Row className="rl-table-header flex_center justify-content-between">
              <Col md="auto"></Col>
              <Col md={4} className="rl-table-search"></Col>
            </Row>
            <div className=" rl-tab-block">
              <TabView
                selectedTab={index}
                type="admin-discount"
                getTabIndex={handleTabChange}
                tabs={[
                  {
                    show,
                    label: "Variant Price",
                    children: (
                      <Row className="rl-admin-table rl-custom-pagination">
                        <Col >
                          <Col md="auto" className="text-end mb-3">
                            <CustomButton
                              className="me-3 rl-btn-secondary"
                              onClick={addVariantHandler}
                            >
                              {" "}
                              Add Variant
                            </CustomButton>
                          </Col>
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
                    ),
                  },
                  {
                    show: show,
                    label: "Variant Time",
                    children: (
                      <Row className="rl-admin-table rl-custom-pagination">
                        <Col className="mt-4">
                          <Col md="auto" className="text-end mb-3">
                            <CustomButton
                              className="me-3 rl-btn-secondary"
                              onClick={addVariantHandler}
                            >
                              {" "}
                              Add Variant
                            </CustomButton>
                          </Col>
                          <CustomTable
                            columns={columnsForVariantTime}
                            data={pageTimeData.rowData}
                            isLoading={pageTimeData.isLoading}
                            manualPagination={false}
                            getSelectedPage={setCurrentPage}
                            totalRows={pageTimeData.totalRows}
                            rowsPerPage={rowsPerPage}
                            currentPage={currentPage}
                          />
                        </Col>
                      </Row>
                    ),
                  },
                  {
                    show: show,
                    label: "Count",
                    children: (
                      <Row className="rl-admin-table rl-custom-pagination">
                        <Col className="mt-4">
                          <Col md="auto" className="text-end mb-3">
                            <CustomButton
                              className="me-3 rl-btn-secondary"
                              onClick={addCountHandler}
                            >
                              {" "}
                              Add Count
                            </CustomButton>
                          </Col>
                          <CustomTable
                            columns={columnsForCount}
                            data={pageCountData.rowData}
                            isLoading={pageCountData.isLoading}
                            manualPagination={false}
                            getSelectedPage={setCurrentPage}
                            totalRows={pageCountData.totalRows}
                            rowsPerPage={rowsPerPage}
                            currentPage={currentPage}
                          />
                        </Col>
                      </Row>
                    ),
                  },
                ]}
              />

            </div>
          </Col>
        </Row>
      </div>
      {/* create / edit service variant modal */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showServiceVariantModal}
        close={toggleModalServiceVariant}
        footer={false}
        header={true}
        className="rl-custom-modal rl-variant-modal"
        headerTitle={`${index === 0 ? 'SERVICE PRICE VARIANT' : 'SERVICE TIME VARIANT'}`}
        size="md"
      >
        <Modal.Body className="reset-password">
          <ServiceVariant
            product_variant_id={productVariantId}
            product_id={product_id}
            product_name={productVariantName}
            index={index}
            isEdit={variantEdit}
            onClose={toggleModalServiceVariant}
          />
        </Modal.Body>
      </CustomModal>

      <CustomModal
        showConfirmCallToAction={true}
        show={showCountModal}
        close={toggleModalCount}
        footer={false}
        header={true}
        className="rl-custom-modal rl-variant-modal"
        headerTitle={'MIN/MAX COUNT'}
        size="md"
      >
        <Modal.Body className="reset-password">
          <ServiceCount
            product_variant_id={productVariantId}
            product_id={product_id}
            product_name={productVariantName}
            index={index}
            isEdit={variantEdit}
            onClose={toggleModalCount}
          />
        </Modal.Body>
      </CustomModal>

      {/* delete confirmation */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showDeleteServiceModal}
        close={toggleModalDeleteService}
        footer={false}
        header={true}
        className="rl-confirm-modal rl-custom-modal"
        headerTitle="Confirm Delete"
        size="sm"
      >
        <Modal.Body className="reset-password">
          <form>
            <Row>
              <span>Are you sure you want to delete this service ?</span>
            </Row>
            <Row className="mb-4 mt-4 rl-modal-btn">
              <ButtonGroup className="my-1">
                <CustomButton
                  onClick={deleteServiceVariantHandler}
                  className="btn btn-primary mx-2"
                >
                  Delete
                </CustomButton>
                <CustomButton
                  className="btn btn-cancel mx-2"
                  onClick={toggleModalDeleteService}
                >
                  Cancel
                </CustomButton>
              </ButtonGroup>
            </Row>
          </form>
        </Modal.Body>
      </CustomModal>
    </div>
  );
};

export default ServiceVariantList;

const formatCountData = (rawData) => {
  if (rawData) {
    const data = rawData.map((addOn) => {
      const unit = addOn.sqft_range_id
        ? formatSqftRange(addOn.squarefoot.square_foot_range)
        : addOn.flat_rate
          ? ChargeType.FLAT_RATE
          : addOn.per_photo
            ? ChargeType.PER_PHOTO
            : "-";
      return {
        name: addOn.product.name,
        id: addOn.id,
        unit,
        product_id: addOn.product_id,
        product_variant_id: addOn.id,
        item_max: addOn?.item_max,
        item_min: addOn?.item_min,
      };
    });

    return data;
  }
};

const formatRowData = (rawData) => {
  if (!Array.isArray(rawData)) return [];

  return rawData.flatMap((product) => {
    const timeVariants = Array.isArray(product.product_variant_time) ? product.product_variant_time : [];
    const priceVariants = Array.isArray(product.product_variant_price) ? product.product_variant_price : [];

    const variants = timeVariants.length > 0 ? timeVariants : priceVariants;

    if (variants.length > 0) {
      return variants.map((variant) => {
        const isTimeVariant = timeVariants.length > 0;

        const unit = variant.squarefoot_id
          ? formatSqftRange(variant.squarefoot?.square_foot_range)
          : variant.flat_rate
            ? ChargeType.FLAT_RATE
            : variant.per_photo
              ? ChargeType.PER_PHOTO
              : "-";

        return {
          name: product.name,
          price: isTimeVariant ? "-" : parseInt(variant.price) || "-",
          id: variant?.id,
          market: variant.market?.name ?? "-",
          unit,
          time: isTimeVariant ? variant.service_time ?? "-" : "-",
          product_id: product.id,
          product_variant_id: variant.id,
          item_max: variant.item_max ?? "-",
          item_min: variant.item_min ?? "-",
        };
      });
    }
    return [];
  });
};


const useProductData = (
  fetchFunction,
  responseKey,
  setState,
  currentPage,
  rowsPerPage,
  product_id,
  selectedAddon
) => {
  React.useEffect(() => {
    setState((prev) => ({
      ...prev,
      rowData: [],
      isLoading: true,
    }));

    const paginationDetails: PaginationModel = {
      page: currentPage,
      limit: rowsPerPage,
    };

    const filterModel: FilterModel = {
      paginationDetails,
      searchParams: "",
      filterObj: { product_id },
    };

    fetchFunction(filterModel)
      .then((response) => {
        setState({
          isLoading: false,
          rowData: responseKey === 'productsCountList' ? formatCountData(response[responseKey]) : formatRowData(response[responseKey]),
          totalPages: response.paginationDetails.totalPages || 0,
          totalRows: response.paginationDetails.totalCount || 0,
        });
      })
      .catch((error) => {
        const message =
          error?.response?.data?.message ||
          error.message ||
          error.toString();
        console.error("Error fetching data:", message);
      });
  }, [currentPage, product_id, selectedAddon]);
};

