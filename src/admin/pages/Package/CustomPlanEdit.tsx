import React, { Dispatch, useCallback, useEffect, useState } from "react";
import { ChargeType } from "../../../constants/Consts"
// hook-forms
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { CalcTotalSchema, FormCalcTotal } from "./PlanSchema";
// redux
import { RootState } from "../../../redux/store";
import { useDispatch, useSelector } from "react-redux";
import {
  addPackage,
  clearSelectedPlan,
  deleteCustomPackage,
  deletePackageProductVariant,
  editProductVariantsToPackage,
  getPackageById,
  getPlans,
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
import { PackageProductVariantRequestModel } from "../../models/PackageProductVariant";
// utils
import {
  transformNameAndIdToOption,
  transformRangeAndIdToOption,
} from "../../../utils/DropdownOptions";
import { formatSqftRange } from "../../../utils/SquareFootRangeFormat";
import { productloadOptions } from "../../../utils/LoadOptions";
import { addUnderscore } from "../../../utils/TextFormat";
import { getFields } from "../../../utils/GetObjectById";
// ui
import { ButtonGroup, Col, Form, Modal, Row } from "react-bootstrap";
import CustomButton from "../../../shared/components/Button/CustomButton";
import CustomTable from "../../../shared/components/Table/CustomTable";
import PriceCell from "../../../shared/components/Table/Cell/PriceCell";
import InputCell from "../../../shared/components/Table/Cell/InputCell";
import Title from "../../../shared/components/Title/Title";
import { Chip, FormLabel, TextField } from "@mui/material";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { AsyncPaginate } from "react-select-async-paginate";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import SearchComponent from "../../../shared/components/Search/Search";
import PlanServiceVariants from "./PlanServiceVariants";

import { ArrowClockwise, Search, X } from "react-bootstrap-icons";
import {toast} from "react-toastify";

interface CustomPlanEditProps {
  market_id?: any;
  hasParent?: boolean;
  parent_package_details?: any;
  customer_id?: number;
  brokerage_id?: number;
}

const CustomPlanEdit: React.FunctionComponent<CustomPlanEditProps> = ({
  hasParent,
  parent_package_details,
  customer_id,
  brokerage_id,
}) => {
  const dispatch: Dispatch<any> = useDispatch();

  const activePackage: PackageModel = useSelector((state: RootState) => state.plan.selectedPlan);
  const selectedPlanProductVariantList: AddOnModel[] = useSelector((state: RootState) => state.plan.selectedPlanProductVariantList);
  const marketList: MarketModel[] = useSelector((state: RootState) => state.market.marketList);
  const sqftList: SqftRangeModel[] = useSelector((state: RootState) => state.product.sqftList);
  // hook-forms
  const methods = useForm<FormCalcTotal>({
    resolver: yupResolver(CalcTotalSchema),
  });
  const { handleSubmit, control, getValues, setValue } = methods;

  // watch square_foot
  const w_variant = useWatch({
    control,
    name: "variant",
  });

  useEffect(() => {
    if (w_variant) {
      setActiveSqft(+w_variant);
    } else {
      setActiveSqft(null);
    }
  }, [w_variant]);
  //   dropdowns

  const [activeSqft, setActiveSqft] = useState<number>(null);
  const [activeMarket, setActiveMarket] = useState<number>(null);
  const [variantList, setVariantList] = useState<AddOnModel[]>();
  const [newTotal, setNewTotal] = useState<number>(0);

  const [activeProductId, setActiveProductId] = useState<number>(null);
  // dropdowns
  const [marketOptions, setMarketOptions] = useState<any>([]);
  const [sqftOptions, setSqftOptions] = useState<any>([]);
  // table
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(50);
  const [pageData, setPageData] = useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });

  // add services modal
  const [showAddServicesModal, setShowAddServicesModal] = useState(false);
  const toggleModalAddServices = useCallback(() => {
    setShowAddServicesModal((v) => !v);
  }, []);

  // delete product  modal
  const [packageProductVariantId, setPackageProductVariantId] = useState<number>(null)
  const [showDeleteServiceModal, setShowDeleteServiceModal] = useState(false);
  const toggleModalDeleteService = useCallback(() => {
    setShowDeleteServiceModal((v) => !v);
  }, []);

  //  search product
  const [productSearchParamData, setProductSearchParamData] = useState("");
  const [customPackageName, setCustomPackageName] = useState<string>("");

  // revert back
  const [showRevertPackageModal, setShowRevertPackageModal] = useState(false);

  const toggleModalRevertPackage = useCallback(() => {
    setShowRevertPackageModal((v) => !v);
  }, []);

  const [selectedRowIds, setSelectedRowIds] = useState([]);
  const [newPriceList, setNewPriceList] = useState<
    { product_variant_id: number; new_price: number }[]
  >([]);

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
  useEffect(() => {
    return () => {
      dispatch(resetSelectedPlanProductVariantList());
      //dispatch(clearSelectedPlan());
      setSelectedRowIds([]);
      setNewPriceList([]);
    };
  }, []);

  const calculateTotal = async () => {
    if (!variantList || variantList.length === 0) {
      return 0; // If no matching items found, return 0
    }

    const total = variantList.reduce((acc, item) => {
      return acc + (parseInt(item.new_price) || 0);
    }, 0);
    setNewTotal(total);
    return total; // Add new_price to the accumulated total
  };

  React.useEffect(() => {
    if (marketList) {
      const marketOptionsDropDown = [ { value: '', label: 'Any', data: {} },...transformNameAndIdToOption(marketList) ];
      setMarketOptions(marketOptionsDropDown);
    }
  }, []);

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

  React.useEffect(() => {
    calculateTotal();
  }, [variantList]);

  const handleCellBlur = async (colData: AddOnModel) => {
    console.log("Received data from InputCell:", colData);
    setVariantList((prevVariantList) => {
      const updatedVariantList = prevVariantList.map((variant) => {
        if (variant.product_variant_id === colData.product_variant_id) {
          return {
            ...variant,
            new_price: colData.new_price,
          };
        }
        return variant;
      });

      return updatedVariantList; // Return the updated state
    });

    if (hasParent) {
      await dispatch(updateSelectedPlanProductVariantById(colData));
    } else {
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
          return <> {w_variant && <>Totals </>}</>;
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
              {w_variant && (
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
              {w_variant && (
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
        show: !!w_variant,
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
              {w_variant && (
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
        show: hasParent ? true : false,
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
    [w_variant]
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
      squarefoot: activeSqft && activeSqft,
    };
    if (activeMarket) {
      filter.market_id = activeMarket;
    }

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
    activeMarket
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
          new_price: addOn.price ? parseInt(addOn.price) : 0,
        };
      });

      return data;
    }
  };

  // delete variant from custom package
  const deleteServiceVariantHandler = async () => {
    await dispatch(
      deletePackageProductVariant({
        package_id: activePackage.id,
        package_varient_id: packageProductVariantId,
      })
    );
    toggleModalDeleteService();
    await dispatch(getPackageById(activePackage.id));
  };

  // rename package
  const handleRenamePackage = (event: any) => {
    setCustomPackageName(event.target.value);
  };

  // revert back
  const handlePackageRevert = async (e: any) => {
    await dispatch(deleteCustomPackage(activePackage.id));
    await setCustomPackageName(null);
    await dispatch(resetSelectedPlanProductVariantList());
    await dispatch(resetPlanState());
    await dispatch(
      getPlans({
        brokerage_id,
        customer_id,
      })
    );
    toggleModalRevertPackage();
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
    const matchingItems = selectedPlanProductVariantList.filter(
      (item) =>
        (item.squarefoot_id === +squarefoot_id) ||
        (item.per_photo === 1) ||
        (item.flat_rate === 1)
    );

    if (matchingItems.length === 0) {
      setVariantList([]);
      return 0; // No matching items found
    }
    setVariantList(matchingItems);
  };

  // add services from add service button
  const onAddServicesSelect = (data: any) => {
    setActiveProductId(data.value);
  };
  // onSubmit
  const onSubmit = async (data: any) => {};

  const handlePackageProductsVariantUpdate = async () => {
    if (hasParent) {
      // existing custom package update
      const product_varients = selectedPlanProductVariantList.map(
        ({ package_variant_id, new_price }) => ({
          price: new_price,
          package_product_variant_id: package_variant_id,
        })
      );

      const data: PackageProductVariantRequestModel = {
        package_id: activePackage.id,
        product_varients,
        web_position: activePackage.web_position,
        name: activePackage.name,
      };

      await dispatch(editProductVariantsToPackage(data));
      await dispatch(clearSelectedPlan());
      await dispatch(
        getPlans({
          brokerage_id,
          customer_id,
        })
      );
    } else {
      // custom package create
      const newArr = [];
      const selectedVariArr = Object.entries(selectedRowIds);
      if (selectedVariArr.length == 0) {
        toast.warning('No services selected for customer package');
        throw new Error("No services selected for custom package");
      }
      selectedVariArr.map((vari, index) => {
        newArr.push(vari[1]);
      });
      const productsIds = getFields(newArr, "product_id");
      // unique products
      const products = productsIds.filter((element, index) => {
        return productsIds.indexOf(element) === index;
      });

      const product_varients = newArr.map(({ product_variant_id, price }) => ({
        price,
        product_variant_id,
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

      if (!customPackageName) {
        toast.warning('New Package Name required');
        return;
      }

      await dispatch(
          addPackage({
            code: addUnderscore(customPackageName),
            name: customPackageName,
            category_id: activePackage.category_id,
            price: 0,
            customer_id: customer_id,
            brokerage_id: customer_id ? null : brokerage_id,
            parent_package_id: activePackage.id,
            product_varients: results,
            products,
            web_position: activePackage.web_position,
          })
      );

      dispatch(
          getPlans({
            brokerage_id,
            customer_id,
          })
      );
      dispatch(clearSelectedPlan());

      await setCustomPackageName(null);
      await dispatch(resetSelectedPlanProductVariantList());
      await dispatch(resetPlanState());
      await dispatch(getPlans({ brokerage_id, customer_id, }));
    }

  };

  const handleCancel = () => {
    dispatch(clearSelectedPlan());
  };

  const handleMarketSelect = (e) => {
    const targetValue = e.target.value;

    if (targetValue === '') {
      setActiveMarket(null);
    } else {
      setActiveMarket(targetValue);
    }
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
        <Col md={4} lg={4} className="rl-table-search mb-3">
          <SearchComponent
            placeholder="Search Service"
            label="service_search"
            end_icon={<Search />}
            onSearchComponent={productSearch}
          />
        </Col>
        {hasParent && (
          <Col>
            <CustomButton
              icon={<ArrowClockwise />}
              onClick={toggleModalRevertPackage}
            >
              Revert Back To {parent_package_details?.name}
            </CustomButton>
          </Col>
        )}
      </Row>

      <Form
        onSubmit={handleSubmit(onSubmit)}
        className="form rl-package-form"
        autoComplete="off"
      >
        {!hasParent && (
          <TextField
            fullWidth
            required
            id="standard-basic"
            variant="outlined"
            onBlur={handleRenamePackage}
            label={`Custom Package Name`}
            className={'mb-3'}
            sx={{
              "& .MuiInputLabel-root": {
                color: 'red'
              }
            }}
          />
        )}
        <Row className="flex_center">
          <Col className="form-group rl-dropdown-content rl-select-noinput rl-dropdown-block">
            <FormInputDropdown
              placeholder="Select Market"
              name="market"
              control={control}
              disabled={false}
              label="Select Market"
              options={marketOptions}
              setValue={setValue}
              showEndAdornment={false}
              customOnChange={handleMarketSelect}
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
              endAdornmentOnclick={() => setNewTotal(0)}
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
            showCheckbox={!hasParent}
            isLoading={pageData.isLoading}
            manualPagination={false}
            totalRows={pageData.totalRows}
            rowsPerPage={rowsPerPage}
            currentPage={currentPage}
            onRowSelectStateChange={setSelectedRowIds}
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

      <span>
        {newTotal === 0
          ? "Please select a variant to set new prices and calculate total"
          : `New Price Total : ${newTotal}`}
      </span>

      {hasParent && (
        <div>
          <CustomButton
            // disabled={hasParent}
            className="rl-btn-primary"
            onClick={() => {
              toggleModalAddServices();
              setActiveProductId(null);
            }}
          >
            Add Services
          </CustomButton>
        </div>

      )}



      <Row className="text-start mt-5">
        <Col md={10}>
          <ButtonGroup>
            <CustomButton
              className="btn btn-primary me-2 rl-btn-primary"
              onClick={handlePackageProductsVariantUpdate}
            >
              {hasParent ? "Update" : "Create"}
            </CustomButton>
            <CustomButton
              className="btn btn-cancel ms-2 rl-btn-secondary"
              onClick={handleCancel}
            >
              Cancel
            </CustomButton>
          </ButtonGroup>
        </Col>
      </Row>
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
              product_id={activeProductId}
              onCloseModal={toggleModalAddServices}
            />
          </Form>
        </Modal.Body>
      </CustomModal>

      {/* revert back conformation */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showRevertPackageModal}
        close={toggleModalRevertPackage}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle="Revert Package"
        size="sm"
      >
        <Modal.Body className="reset-password">
          <form>
            <Row>
              <span>
                {" "}
                Are you sure you want to revert "{activePackage.name}" ?
              </span>
            </Row>

            <ButtonGroup className="my-3">
              <CustomButton
                onClick={handlePackageRevert}
                className="btn btn-primary mx-2 rl-btn-primary"
              >
                Revert
              </CustomButton>
              <CustomButton
                className="btn btn-cancel mx-2 rl-btn-secondary"
                onClick={toggleModalRevertPackage}
              >
                Cancel
              </CustomButton>
            </ButtonGroup>
          </form>
        </Modal.Body>
      </CustomModal>
    </div>
  );
};

export default CustomPlanEdit;
