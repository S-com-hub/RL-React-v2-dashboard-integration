import React, { Dispatch } from "react";
import { ChargeType } from "../../../constants/Consts"
// redux
import { RootState } from "../../../redux/store";
import { useDispatch, useSelector } from "react-redux";
import {
  addProductVariantsToPackage,
  getPackageById,
} from "../../../redux/plan/plan.actions";
import ProductService from "../../../api/product.service";
// modals
import { FilterModel } from "../../../shared/model/FilterModel";
import { AddOnModel } from "../../../shared/model/AddOn";
import { PaginationModel } from "../../../shared/model/Pagination";
import { PackageModel } from "../../../shared/model/Package";
// utils
import { formatSqftRange } from "../../../utils/SquareFootRangeFormat";
import { getFields } from "../../../utils/GetObjectById";
// ui
import { ButtonGroup, Col, Row } from "react-bootstrap";
import CustomTable from "../../../shared/components/Table/CustomTable";
import PriceCell from "../../../shared/components/Table/Cell/PriceCell";
import InputCell from "../../../shared/components/Table/Cell/InputCell";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { toast } from "react-toastify";

interface PlanServiceVariantsProps {
  product_id?: number;
  onCloseModal?: any;
  market_id?: number;
}

const PlanServiceVariants: React.FunctionComponent<
  PlanServiceVariantsProps
> = ({ product_id, onCloseModal ,market_id }) => {
  const dispatch: Dispatch<any> = useDispatch();
  const activePackage: PackageModel = useSelector(
    (state: RootState) => state.plan.selectedPlan
  );

  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(20);
  const [pageData, setPageData] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });

  const [selectedRowIds, setSelectedRowIds] = React.useState([]);

  const [newPriceList, setNewPriceList] = React.useState<
    { product_variant_id: number; new_price: number }[]
  >([]);

  //  clean up
  React.useEffect(() => {
    return () => {
      setNewPriceList([]);
      setSelectedRowIds([]);
    };
  }, []);

  const handleCellBlur = (colData: AddOnModel) => {
    console.log("Received data from InputCell:", colData);
    const existingIndex = newPriceList.find(
      (item) => item.product_variant_id === colData.product_variant_id
    );

    if (existingIndex) {
      setNewPriceList((prevList) =>
        prevList.map((item) =>
          item.product_variant_id === existingIndex.product_variant_id
            ? { ...item, new_price: colData.new_price }
            : item
        )
      );
    } else {
      setNewPriceList((prevList) => [
        ...prevList.filter(
          (item) => item.product_variant_id !== colData.product_variant_id
        ),
        {
          product_variant_id: colData.product_variant_id,
          new_price: colData.new_price,
        },
      ]);
    }
  };

  const columns = React.useMemo(
    () => [
      {
        Header: "ID",
        accessor: "id",
        show: false,
      },
      {
        Header: " Product Variant ID",
        accessor: "product_variant_id",
        show: false,
      },

      {
        Header: " Product ID",
        accessor: "product_id",
        show: false,
      },

      {
        Header: " Service Name",
        accessor: "name",
        flex: 1,
      },
      {
        Header: " Time",
        accessor: "time",
        flex: 1,
      },
      {
        Header: " Unit",
        accessor: "unit",
        flex: 1,
      },

      {
        Header: "Market",
        accessor: "market",
        flex: 1,
      },

      {
        Header: "Current Price",
        accessor: "price",
        flex: 1,
        Cell: PriceCell,
      },
      {
        Header: "New Price",
        accessor: "new_price",
        className: "rl-new-price",
        flex: 1,
        Cell: ({ value, row, column }) => (
          <InputCell
            value={value}
            row={row}
            column={column}
            handleOnBlur={handleCellBlur}
          />
        ),

        disableSortBy: true,
      },
    ],
    []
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
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      searchParams: "",
      filterObj: {
        product_id,
        market:market_id
      },
    };
    ProductService.getProductVarientList(filterModel).then(
      (response) => {
        setPageData({
          isLoading: false,
          rowData: formatRowData(response.productsVarientList),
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
  }, [currentPage, dispatch, product_id]);

  const formatRowData = (rawData) => {
    if (rawData) {
      const data = rawData.map((addOn, index) => {
        const unit = addOn.squarefoot_id
          ? formatSqftRange(addOn.squarefoot.square_foot_range)
          : addOn.flat_rate
          ? ChargeType.FLAT_RATE
          : addOn.per_photo
          ? ChargeType.PER_PHOTO
          : "-";
        return {
          name: addOn.product.name,
          price: addOn.price,
          id: addOn.id,
          market: addOn.market && addOn.market.name,
          unit,
          time: addOn.service_time,
          product_id: addOn.product_id,
          product_variant_id: addOn.id,
          new_price: addOn.price,
        };
      });

      return data;
    }
  };

  const handleProductVariantAdd = async () => {
    const newArr = [];
    const selectedVariArr = Object.entries(selectedRowIds);
    selectedVariArr.map((vari, index) => {
      newArr.push(vari[1]);
    });
    const productsIds = getFields(newArr, "product_id");
    // unique products
    const products = productsIds.filter((element, index) => {
      return productsIds.indexOf(element) === index;
    });

    const product_varients = newArr.map(({ id, price }) => ({
      price: price,
      product_variant_id: id,
    }));

    const priceMap = new Map(
      newPriceList.map((item) => [item.product_variant_id, item.new_price])
    );

    const results = product_varients.map((selectedVariant) => ({
      ...selectedVariant,
      price:
        priceMap.get(selectedVariant.product_variant_id) ||
        selectedVariant.price,
    }));

    if (results.length > 0) {
      await dispatch(
        addProductVariantsToPackage({
          package_id: activePackage.id,
          product_varients: results,
          products,
        })
      );
      await dispatch(getPackageById(activePackage.id));
      await onCloseModal();
    } else {
      toast.warning(
        "Select at least one service variant to add to your package!", { autoClose: false }
      );
    }
  };

  return (
    <div className="mt-4">
      <div className="rl-common-content rl-admin-form-bg">
        <Row>
          {/* <Col md={12}> */}
            {product_id ? (
              <Col md={12} className="custom-form-bg">
              <Row className="rl-admin-table rl-custom-pagination">
                <Col className="mt-4">
                  <CustomTable
                    columns={columns}
                    data={pageData.rowData}
                    isLoading={pageData.isLoading}
                    manualPagination={true}
                    getSelectedPage={setCurrentPage}
                    totalRows={pageData.totalRows}
                    rowsPerPage={rowsPerPage}
                    currentPage={currentPage}
                    showCheckbox={true}
                    onRowSelectStateChange={setSelectedRowIds}
                  />
                </Col>
              </Row>
              </Col>
            ) : (
              <Col md={12} className="custom-form-bg rl-pick-service">
              <p>Pick a service to choose variants</p>
              </Col>
            )}
          {/* </Col> */}
        </Row>
        <Row className="text-start mt-5">
          <Col md={10}>
            <ButtonGroup>
              <CustomButton
                className="btn btn-primary me-2 rl-btn-primary"
                onClick={handleProductVariantAdd}
              >
                Add
              </CustomButton>
              <CustomButton
                className="btn btn-cancel ms-2 rl-btn-secondary"
                onClick={onCloseModal}
              >
                Cancel
              </CustomButton>
            </ButtonGroup>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default PlanServiceVariants;
