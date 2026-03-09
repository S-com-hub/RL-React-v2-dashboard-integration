import React, { Dispatch } from "react";
import { ChargeType } from "../../../constants/Consts"
// hook-forms
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { CalcTotalSchema, FormCalcTotal } from "./PlanSchema";
// redux
import { RootState } from "../../../redux/store";
import { useDispatch, useSelector } from "react-redux";
import {
  deletePackageProductVariant,
  getPackageById,
  getProductVariantsToPackage,
  resetPlanState,
  resetSelectedPlanProductVariantList,
  updateSelectedPlanProductVariantById,
} from "../../../redux/plan/plan.actions";
import ProductService from "../../../api/product.service";
// models
import { PackageModel } from "../../../shared/model/Package";
import { AddOnModel } from "../../../shared/model/AddOn";
import { SqftRangeModel } from "../../../shared/model/SqftRange";
import { MarketModel } from "../../../shared/model/Market";
import { PaginationModel } from "../../../shared/model/Pagination";
import { FilterModel } from "../../../shared/model/FilterModel";
// utils
import {
  transformNameAndIdToOption,
  transformRangeAndIdToOption,
} from "../../../utils/DropdownOptions";
import { formatSqftRange } from "../../../utils/SquareFootRangeFormat";
import { productloadOptions } from "../../../utils/LoadOptions";

// ui
import { ButtonGroup, Col, Form, Modal, Row } from "react-bootstrap";
import CustomButton from "../../../shared/components/Button/CustomButton";
import CustomTable from "../../../shared/components/Table/CustomTable";
import PriceCell from "../../../shared/components/Table/Cell/PriceCell";
import InputCell from "../../../shared/components/Table/Cell/InputCell";
import Title from "../../../shared/components/Title/Title";
import { Chip } from "@mui/material";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { AsyncPaginate } from "react-select-async-paginate";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import SearchComponent from "../../../shared/components/Search/Search";

import { Search, X } from "react-bootstrap-icons";
import PlanServiceVariants from "./PlanServiceVariants";

interface PlanServiceVariantListProps {
  editable?: boolean;
}

const PlanServiceVariantList: React.FunctionComponent<
  PlanServiceVariantListProps
> = ({ editable = false }) => {
  const dispatch: Dispatch<any> = useDispatch();

  const activePackage: PackageModel = useSelector((state: RootState) => state.plan.selectedPlan);
  const selectedPlanProductVariantList: AddOnModel[] = useSelector((state: RootState) => state.plan.selectedPlanProductVariantList);

  const marketList: MarketModel[] = useSelector((state: RootState) => state.market.marketList);

  const sqftList: SqftRangeModel[] = useSelector((state: RootState) => state.product.sqftList);
  // hook-forms
  const methods = useForm<FormCalcTotal>({ resolver: yupResolver(CalcTotalSchema) });
  const { handleSubmit, control, getValues, setValue } = methods;

  const [activeMarket, setActiveMarket] = React.useState<number>(null);
  const [activeSqft, setActiveSqft] = React.useState<number>(null);
  // watch market
  const w_market = useWatch({
    control,
    name: "market",
  });

  React.useEffect(() => {
    if (w_market) {
      setActiveMarket(+w_market);
    } else {
      //   setActiveMarket(market_id);
      setActiveMarket(null);
    }
  }, [w_market]);

  // watch square_foot
  const w_variant = useWatch({
    control,
    name: "variant",
  });

  React.useEffect(() => {
    if (w_variant) {
      // setValue("market", w_market);
      setActiveSqft(+w_variant);
    } else {
      setActiveSqft(null);
    }
  }, [w_variant]);
  //   dropdowns


  const [activeProductId, setActiveProductId] = React.useState<number>(null);
  // dropdowns
  const [marketOptions, setMarketOptions] = React.useState<any>([]);
  const [sqftOptions, setSqftOptions] = React.useState<any>([]);
  // table
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(20);
  const [pageData, setPageData] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });

  // add services modal
  const [showAddServicesModal, setShowAddServicesModal] = React.useState(false);
  const toggleModalAddServices = React.useCallback(() => {
    setShowAddServicesModal((v) => !v);
  }, []);

  // delete product  modal
  const [packageProductVariantId, setPackageProductVariantId] =
    React.useState<number>(null);

  const [showDeleteServiceModal, setShowDeleteServiceModal] =
    React.useState(false);
  const toggleModalDeleteService = React.useCallback(() => {
    setShowDeleteServiceModal((v) => !v);
  }, []);

  //  search product
  const [productSearchParamData, setProductSearchParamData] =
    React.useState("");

  const getWebPositionLabel = (web_position: any) => {
    switch (web_position) {
      case 1:
        return "Left";
      case 2:
        return "Center";
      case 3:
        return "Right";

      default:
        return "";
    }
  };

  //  clean up
  React.useEffect(() => {
    return () => {
      dispatch(resetSelectedPlanProductVariantList());
    };
  }, []);

  const calculateTotal = (market, squarefoot_id) => {
    const matchingItems = selectedPlanProductVariantList.filter(
      (item) =>
        (item.market_id === market && item.squarefoot_id === squarefoot_id) ||
        (item.market_id === market && item.per_photo === 1) ||
        (item.market_id === market && item.flat_rate === 1)
    );

    if (matchingItems.length === 0) {
      return 0; // No matching items found
    }

    const total = matchingItems.reduce((acc, item) => {
      return acc + (parseInt(item.new_price) || 0);
    }, 0);

    return total;
  };

  React.useEffect(() => {
    if (marketList) {
      const marketOptionsDropDown = transformNameAndIdToOption(marketList);
      setMarketOptions(marketOptionsDropDown);
    }
  }, [marketList]);

  React.useEffect(() => {
    if (sqftList) {
      const sqftOptionsDropDown = transformRangeAndIdToOption(sqftList);
      setSqftOptions(sqftOptionsDropDown);
    }
  }, [sqftList]);

  const handleVariantDelete = (id: number) => {
    setPackageProductVariantId(id);
    toggleModalDeleteService();
  };

  const deleteServiceVariantHandler = async () => {
    dispatch(
        deletePackageProductVariant({
          package_id: activePackage.id,
          package_varient_id: packageProductVariantId,
        })
    );
    toggleModalDeleteService();
    dispatch(getPackageById(activePackage.id));
  };

  const handleCellBlur = async (colData: AddOnModel) => {
    dispatch(updateSelectedPlanProductVariantById(colData));
  };

  const columns = React.useMemo(
    () => [
      {
        Header: "ID",
        accessor: "id",
        show: false,
      },
      {
        Header: " Package ID",
        accessor: "package_id",
        show: false,
      },
      {
        Header: " Package Variant ID",
        accessor: "package_variant_id",
        show: false,
      },
      {
        Header: " Product ID",
        accessor: "product_id",
        show: false,
      },
      {
        Header: " Product Variant ID",
        accessor: "product_variant_id",
        show: false,
      },
      {
        Header: " Service Name",
        accessor: "name",
        flex: 1,
        Footer: (info) => {
          return <> {w_market && w_variant && <>Totals </>}</>;
        },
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
        Header: "Retail Price",
        accessor: "ala_carte_price",
        flex: 1,
        Cell: PriceCell,
        Footer: (info) => {
          // Only calculate total visits if rows change
          const total = React.useMemo(
            () =>
              info.rows.reduce(
                (sum, row) => parseInt(row.values.ala_carte_price) + sum,
                0
              ),
            [info.rows]
          );
          return (
            <>
              {w_market && w_variant && (
                <span className="rl-total-price">
                  <span className="rl-price-count">{total}</span>
                </span>
              )}
            </>
          );
        },
      },
      {
        Header: "Current Price",
        accessor: "price",
        flex: 1,
        Cell: PriceCell,
        Footer: (info) => {
          // Only calculate total visits if rows change
          const total = React.useMemo(
            () =>
              info.rows.reduce(
                (sum, row) => parseInt(row.values.price) + sum,
                0
              ),
            [info.rows]
          );

          return (
            <>
              {w_market && w_variant && (
                <span className="rl-total-price">
                  <span className="rl-price-count">{total}</span>
                </span>
              )}
            </>
          );
        },
      },

      {
        Header: "New Price",
        accessor: "new_price",
        className: "rl-new-price",
        flex: 1,
        show: editable,
        Cell: ({ value, row, column }) => (
          <InputCell
            value={value}
            row={row}
            column={column}
            handleOnBlur={handleCellBlur}
          />
        ),
        Footer: (info) => {
          return (
            <>
              {w_market && w_variant && (
                <span className="rl-total-price">
                  {/* <span className="rl-price-count">{calculateTotal(activeMarket,activeSqft)}</span> */}
                </span>
              )}
            </>
          );
        },
        disableSortBy: true,
      },

      {
        show: editable,
        Header: "Delete",
        accessor: "actions",
        disableSortBy: true,
        Cell: (props) => {
          const rowIdx = props.row.values;
          return (
            <div className="rl-table-icon">
              <span className="text-muted">
                <ButtonGroup>
                  <CustomButton
                    className="rl-delete-icon"
                    icon={<X className="mx-2" />}
                    onClick={() =>
                      handleVariantDelete(rowIdx.package_variant_id)
                    }
                  ></CustomButton>
                </ButtonGroup>
              </span>
            </div>
          );
        },
        flex: 1,
      },
    ],
    [w_market, w_variant]
  );

  React.useEffect(() => {
    setPageData((prevState) => ({
      ...prevState,
      rowData: [],
      isLoading: true,
    }));

    const paginationDetails: PaginationModel = {
      page: currentPage,
      limit: rowsPerPage,
    };
    let filter;

    filter = {
      market_id: activeMarket && activeMarket,
      squarefoot: activeSqft && activeSqft,
    };

    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      searchParams: productSearchParamData,
      filterObj: filter,
    };
    ProductService.getProductVariantsByPackageId(
      +activePackage.id,
      filterModel
    ).then(
      (response) => {
        const Products: AddOnModel[] = [];
        const resArr = response.productsList ? response.productsList : [];

        for (let i = 0; i < resArr.length; i++) {
          let { price, id, package_id, product_variant_id } = resArr[i];

          let {
            service_time,
            flat_rate,
            per_photo,
            market,
            squarefoot_id,
            product_id,
            price: ala_carte_price,
          } = resArr[i].product_variant_price;

          let discounted_price: number | null;
          if (
            resArr[i].package_product_variant_discount &&
            resArr[i].package_product_variant_discount.length > 0
          ) {
            const discountCodeExsist = resArr[
              i
            ].package_product_variant_discount.find(
              (discount) => discount.discount_id == filter.discount_id
            );

            if (discountCodeExsist) {
              discounted_price = discountCodeExsist.price;
            }
          } else {
            discounted_price = null;
          }

          let { code, name, is_addon, type, addon_type_id } =
            resArr[i].product_variant_price.product;

          let { square_foot_range, min_range, max_range } =
            resArr[i].product_variant_price.squarefoot != null &&
            resArr[i].product_variant_price.squarefoot;

          let Product: AddOnModel = {
            package_variant_id: id,
            package_id,
            ala_carte_price,
            product_variant_id,
            discounted_price,
            price,
            service_time,
            flat_rate,
            per_photo,
            market: market.name,
            market_id: market.id,
            code,
            name,
            id: product_id,
            is_addon,
            addon_type_id,
            type,
            new_price: price,
            squarefoot_id,
            squarefoot: {
              squarefoot_id,
              square_foot_range,
              max_range,
              min_range,
            },
          };
          Products.push(Product);
        }
        dispatch(getProductVariantsToPackage(Products));
        setPageData({
          isLoading: false,
          rowData: formatRowData(Products),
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
  }, [
    currentPage,
    dispatch,
    activePackage,
    productSearchParamData,
    activeSqft,
    activeMarket,
  ]);

  const formatRowData = (rawData) => {
    if (rawData) {
      //   setTotal(sumObjArray(rawData, "price"));

      const data = rawData.map((addOn, index) => {
        const unit = addOn.squarefoot_id
          ? formatSqftRange(addOn.squarefoot.square_foot_range)
          : addOn.flat_rate
          ? ChargeType.FLAT_RATE
          : addOn.per_photo
          ? ChargeType.PER_PHOTO
          : "-";
        const matchingItem = selectedPlanProductVariantList.find(
          (item) => item.package_variant_id === addOn.package_variant_id
        );
        return {
          ala_carte_price: addOn.ala_carte_price,
          name: addOn.name,
          price: addOn.price ? addOn.price : 0,
          id: addOn.id,
          market: addOn.market,
          product_id: addOn.id,
          unit: unit,
          time: addOn.service_time,
          package_id: activePackage.id,
          package_variant_id: addOn.package_variant_id,
          product_variant_id: addOn.product_variant_id,
          new_price: null,
        };
      });

      return data;
    }
  };

  // product search
  const productSearch = (e: any) => {
    setProductSearchParamData(e.target.value);
    setCurrentPage(1);
  };

  // total calculation
  const handleChangeSqft = () => {
    const squarefoot_id = getValues("variant");
    setActiveSqft(+squarefoot_id);
    setCurrentPage(1);
  };
  const handleChangeMarket = () => {
    const market_id = getValues("market");
    setActiveMarket(+market_id);
    setCurrentPage(1);
  };

  // add services from add service button
  const onAddServicesSelect = (data: any) => {
    setActiveProductId(data.value);
  };
  // onSubmit
  const onSubmit = (data: any) => {
    // console.log(JSON.stringify(data, null, 2));
  };

  return (
    <div className="rl-custom-package-content">
      <Row className="rl-update-package mt-3">
        <Col>
          <span className="rl-update-title">
            <Title className="modal-title mb-4">{activePackage.name}</Title>
          </span>
        </Col>

        <Col className="flex_justify_end">
          <Chip
            className="col-md-2"
            label={getWebPositionLabel(activePackage.web_position)}
            variant="outlined"
          />
        </Col>
      </Row>
      <Row className="rl-package-search">
        <Col md={4} lg={4} className="rl-table-search mb-5">
          <SearchComponent
            placeholder="Search Service"
            label="service_search"
            end_icon={<Search />}
            onSearchComponent={productSearch}
          />
        </Col>
      </Row>

      <Form
        onSubmit={handleSubmit(onSubmit)}
        className="form rl-package-form"
        autoComplete="off"
      >
        <Row className="flex_center">
          <Col className="form-group rl-dropdown-content rl-select-noinput rl-dropdown-block">
            <FormInputDropdown
              placeholder="Select Market"
              name="market"
              control={control}
              customOnChange={handleChangeMarket}
              label="Select Market"
              options={marketOptions}
              setValue={setValue}
            />
          </Col>
          <Col className="form-group rl-dropdown-content rl-select-noinput rl-dropdown-block">
            <FormInputDropdown
              placeholder="Select Variant"
              name="variant"
              label="Select Variant"
              control={control}
              options={sqftOptions}
              customOnChange={handleChangeSqft}
              setValue={setValue}
            />
          </Col>
        </Row>
      </Form>

      <Row className="rl-admin-table rl-custom-pagination align-items-center mt-4">
        <Col className="rl-table-input">
          <CustomTable
            columns={columns}
            data={pageData.rowData}
            getSelectedPage={setCurrentPage}
            isLoading={pageData.isLoading}
            manualPagination={false}
            totalRows={pageData.totalRows}
            rowsPerPage={rowsPerPage}
            currentPage={currentPage}
            footer={true}
            noDataMessage={
              <p>
                no products available <br /> try different market sqft
                combination
              </p>
            }
          />
        </Col>
      </Row>
      {editable && (
        <CustomButton
          // disabled={isParent}
          className="rl-btn-primary"
          onClick={() => {
            toggleModalAddServices();
            setActiveProductId(null);
          }}
        >
          Add Services
        </CustomButton>
      )}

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

      {/* add services*/}
      <CustomModal
        showConfirmCallToAction={true}
        show={showAddServicesModal}
        close={toggleModalAddServices}
        footer={false}
        header={true}
        className="rl-custom-modal rl-addservice-modal"
        headerTitle="ADD SERVICE(S)"
        size="lg"
      >
        <Modal.Body className="reset-password mb-5">
          <Form className="form" autoComplete="off">
            <AsyncPaginate
              className="rl-dropdown-list text-start"
              // value={addedService}
              loadOptions={productloadOptions}
              onChange={onAddServicesSelect}
              placeholder="Choose Service"
              additional={{
                page: 1,
              }}
            />
            <PlanServiceVariants
              market_id={activeMarket}
              product_id={activeProductId}
              onCloseModal={toggleModalAddServices}
            />
          </Form>
        </Modal.Body>
      </CustomModal>
    </div>
  );
};

export default PlanServiceVariantList;
