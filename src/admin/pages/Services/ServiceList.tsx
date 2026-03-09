import React, { Dispatch } from "react";
import { ChargeType } from "../../../constants/Consts"
import { useLocation, useNavigate } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import {
  deleteProductVariant,
  deleteProductVariantTime,
  getFeaturedProduct,
  getProductTypes,
} from "../../../redux/product/product.actions";
import ProductService from "../../../api/product.service";
import { selectCurrentUserRole } from "../../../redux/auth/auth.selectors";
import { formatSqftRange } from "../../../utils/SquareFootRangeFormat";
import {
  transformNameAndIdToOption,
  transformRangeAndIdToOption,
} from "../../../utils/DropdownOptions";
import { PaginationModel } from "../../../shared/model/Pagination";
import { FilterModel } from "../../../shared/model/FilterModel";
import { SqftRangeModel } from "../../../shared/model/SqftRange";
import { AddOnModel } from "../../../shared/model/AddOn";
import Title from "../../../shared/components/Title/Title";
import CustomButton from "../../../shared/components/Button/CustomButton";
import ServiceVariant from "./ServiceVariant";
import CustomTable from "../../../shared/components/Table/CustomTable";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import {
  ButtonGroup,
  CardGroup,
  Col,
  Container,
  Modal,
  Row,
} from "react-bootstrap";
import CardComponent from "../../../shared/components/Card/Card";
import { Boxes, PencilFill, Search, X } from "react-bootstrap-icons";
import PriceCell from "../../../shared/components/Table/Cell/PriceCell";
import { MarketModel } from "../../../shared/model/Market";
import TabView from "../../../shared/components/Tab/TabView";
import ServiceListTableHeader from "./ServiceListTableHeader";
interface ServiceListProps {

}
const ServiceList: React.FunctionComponent<ServiceListProps> = ({

}) => {
  // hook-forms
  const methods = useForm({});
  const { control, getValues, setValue } = methods;
  // navigate
  let navigate = useNavigate();
  let location = useLocation();
  // store
  const featuredProductsList: AddOnModel[] = useSelector(
    (state: RootState) => state.product.featuredProducts
  );

  const sqftList: SqftRangeModel[] = useSelector(
    (state: RootState) => state.product.sqftList
  );

  const marketList: MarketModel[] = useSelector(
    (state: RootState) => state.market.marketList
  );

  const serviceAPIStatus: boolean = useSelector(
    (state: RootState) => state.status.successStatus
  );
  const adminRole = useSelector(selectCurrentUserRole);
  const dispatch: Dispatch<any> = useDispatch();

  //  useState
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(20);
  const [pageData, setPageData] = React.useState<any>({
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
  const [variantId, setVariantId] = React.useState<number>(null);
  const [productSearchParamData, setProductSearchParamData] =
    React.useState("");
  const [activeMarket, setActiveMarket] = React.useState<number>(null);
  const [activeSqft, setActiveSqft] = React.useState<number>();
  const [marketOptions, setMarketOptions] = React.useState<any>([]);
  const [sqftOptions, setSqftOptions] = React.useState<any>([]);
  const [index, setIndex] = React.useState<number>(0);
  const [show, setShow] = React.useState(true);
  const [showServiceVariantModal, setShowServiceVariantModal] =
    React.useState(false);
  const [showDeleteServiceModal, setShowDeleteServiceModal] =
    React.useState(false);

  const columns = React.useMemo(
    () => [
      {
        Header: " ID",
        accessor: "id",
        show: false,
      },
      {
        Header: " Variant ID",
        accessor: "product_variant_id",
        show: false,
      },
      {
        Header: " Service Name",
        accessor: "name",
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
        Header: "Edit/Delete",
        accessor: "actions",
        show:
          (adminRole === "owner" || adminRole === "super_admin")
            ? true
            : false,
        disableSortBy: true,
        Cell: (props) => {
          const rowIdx = props.row.values;

          return (
            <>
              {(adminRole === "owner" || adminRole === "super_admin") && (
                <div className="rl-table-icon">
                  <span className="text-muted">
                    <ButtonGroup>
                      <CustomButton
                        icon={<PencilFill className="mx-2" />}
                        onClick={() => editProduct(rowIdx.id)}
                      ></CustomButton>
                      <CustomButton
                        className="rl-delete-icon"
                        icon={<X className="mx-2" />}
                        onClick={() => deleteProduct(rowIdx.product_variant_id)}
                      ></CustomButton>
                    </ButtonGroup>
                  </span>
                </div>
              )}
            </>
          );
        },
        flex: 1,
      },
    ],
    []
  );
  const columnsWithoutPrice = columns.filter(column => column.accessor !== 'price' && column.accessor !== 'name');
  const columnsForVariantTime = [
    { Header: " Service Name", accessor: "name", flex: 1 }, { Header: "Time", accessor: "time", flex: 1 }, ...columnsWithoutPrice

  ];
  const toggleModalServiceVariant = React.useCallback(() => {
    setShowServiceVariantModal((v) => !v);
  }, []);
  const toggleModalDeleteService = React.useCallback(() => {
    setShowDeleteServiceModal((v) => !v);
  }, []);

  //market watch
  const w_market = useWatch({
    control,
    name: "market",
  });
  const w_variant = useWatch({
    control,
    name: "variant",
  });

  React.useEffect(() => {
    if (w_market) {
      // setValue("market", w_market);
      setActiveMarket(w_market);
    } else setActiveMarket(null);
  }, [w_market]);

  React.useEffect(() => {
    if (w_variant) {
      // setValue("market", w_market);
      setActiveSqft(w_variant);
    } else {
      setActiveSqft(null);
    }
  }, [w_variant]);
  
  React.useEffect(() => {
    if (index !== 0 && index !== 1) return;
  
    // Reset page data or time data based on the index
    const resetPageData = (setter) => {
      setter((prevState) => ({
        ...prevState,
        rowData: [],
        isLoading: true,
      }));
    };
  
    if (index === 0) {
      resetPageData(setPageData);
    } else if (index === 1) {
      resetPageData(setPageTimeData);
    }
  
    // Construct pagination details
    const paginationDetails: PaginationModel = {
      page: currentPage,
      limit: rowsPerPage,
    };
  
    // Get market and variant values
    const market_now = getValues("market");
    const variant_now = getValues("variant");
  
    if (!market_now) {
      setActiveMarket(null);
    }
    if (!variant_now) {
      setActiveSqft(null);
    }
  
    // Construct filter object
    const filter = {
      market: activeMarket || null,
      squarefoot: activeSqft || null,
    };
  
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      searchParams: productSearchParamData,
      filterObj: filter,
    };
  
    // API call function
    const fetchData = async (apiCall, setter, formatter) => {
      try {
        const response = await apiCall(filterModel);
        setter({
          isLoading: false,
          rowData: formatter(response.productsVarientList || response.productsVarientTimeList),
          totalPages: response.paginationDetails?.totalPages || 0,
          totalRows: response.paginationDetails?.totalCount || 0,
        });
      } catch (error) {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        console.error(message);
      }
    };
  
    // Determine which API to call based on the index
    if (index === 0) {
      fetchData(ProductService.getProductVarientListV2, setPageData, formatRowData);
    } else if (index === 1) {
      fetchData(ProductService.getProductVarientTimeList, setPageTimeData, formatRowData);
    }
  }, [
    currentPage,
    dispatch,
    serviceAPIStatus,
    productSearchParamData,
    activeMarket,
    activeSqft,
    w_market,
    w_variant,
    index,
  ]);

  // useEffects
  React.useEffect(() => {
    dispatch(getFeaturedProduct());
    setValue("markets", { label: "", value: "" });
    dispatch(getProductTypes());
  }, []);
  React.useEffect(() => {
    if (productSearchParamData) {
      setCurrentPage(1);
    }
  }, [productSearchParamData]);

  React.useEffect(() => {
    if (marketList) {
      const marketOptionsDropDown = transformNameAndIdToOption(marketList);
      setMarketOptions(marketOptionsDropDown);
    }
  }, [marketList]);

  React.useEffect(() => {
    if (!sqftList) return;
    const seenIds = new Set<number>();
    const filteredSqftOptions = sqftList.filter(item => {
      if (seenIds.has(item.id)) return false;
      seenIds.add(item.id);
      return index === 0 ? item.type !== 2 : item.type !== 1;
    });
  
    const extendedSqftList = [...filteredSqftOptions];
  
    const additionalOptions = [
      { id: 800, square_foot_range: ChargeType.PER_PHOTO },
      { id: 900, square_foot_range: ChargeType.FLAT_RATE },
    ];
  
    additionalOptions.forEach(option => {
      if (!extendedSqftList.some(item => item.id === option.id)) {
        extendedSqftList.push(option);
      }
    });
  
    const sqftOptionsDropDown = transformRangeAndIdToOption(extendedSqftList);
    setSqftOptions(sqftOptionsDropDown);
  }, [sqftList, index]);
  

  function resolveUnit(source: any): string {
    if (!source) return "-";
    if (source?.squarefoot_id) return formatSqftRange(source?.squarefoot?.square_foot_range);
    if (source.flat_rate) return ChargeType.FLAT_RATE;
    if (source.per_photo) return ChargeType.PER_PHOTO;
    return "-";
  }

  function formatRowData(rawData) {
    if (!Array.isArray(rawData)) return [];
  
    return rawData.flatMap((product) => {
      const timeVariants = Array.isArray(product.product_variant_time) ? product.product_variant_time : [];
      const priceVariants = Array.isArray(product.product_variant_price) ? product.product_variant_price : [];
  
      const variants = timeVariants.length > 0 ? timeVariants : priceVariants;
  
      if (variants.length > 0) {
        return variants.map((variant) => ({
          name: product.name,
          price: parseInt(variant?.price) || "-",
          id: product.id,
          market: variant.market?.name ?? "-",
          unit: resolveUnit(variant),
          time: variant.service_time ?? "-",
          time_unit: resolveUnit(variant),
          product_variant_id: variant.id,
        }));
      }
      // Fallback if both variant arrays are empty or missing
      return [{
        name: product.name,
        price: "",
        id: product.id,
        market: "-",
        unit: "-",
        time: "-",
        time_unit: "-",
        product_variant_id: null,
      }];
    });
  }
  
  async function editProduct(productId: number) {
    navigate(`/admin/manage-services/manage-service/${productId}`);
  };

  const onEditCardMostPopular = (id: number) => {
    navigate(`/admin/manage-services/manage-service/${id}`);
  };

  async function deleteProduct(variantId: number) {
    setVariantId(variantId);
    toggleModalDeleteService();
  };

  const deleteServiceHandler = () => {
    if (index === 0) {
      dispatch(deleteProductVariant(variantId));
    } else {
      dispatch(deleteProductVariantTime(variantId));
    }

    setTimeout(() => toggleModalDeleteService(), 500);
  };
  const productSearch = (e: any) => {
    const value = e.target.value;
    setProductSearchParamData(value);
  };

  const handleChangeSqft = () => {
    const squarefoot_id = getValues("variant");
    setActiveSqft(+squarefoot_id);
  };
  const handleChangeMarket = () => {
    const market_id = getValues("market");
    setActiveMarket(+market_id);
  };

  return (
    <Container fluid className="rl-service-section">
      {!location.pathname.split("/").includes("manage-discount-code") && (
        <>
          <Title className="admin-subtitle rl-admin-heading" icon={<Boxes />}>
            <span className="rl-admim-title rl-page-title">Service</span>
          </Title>
          <div className="rl-common-content mb-5">
            <Row className="mb-2 mt-4">
              <CardGroup className="row">
                {featuredProductsList &&
                  featuredProductsList.length > 0 &&
                  featuredProductsList
                    .slice(0, 3)
                    .map((addOn: any, index: number) => {
                      return (
                        <Col md={4} key={index} className="rl-service-slider">
                          {adminRole === "admin" ? (
                            <CardComponent
                              title={`Most Popular Addon #${++index}`}
                              onEdit={() => onEditCardMostPopular(addOn.id)}
                              AddonData={addOn}
                              type="most-popular"
                              disableEdit={true}
                            ></CardComponent>
                          ) : (
                            <CardComponent
                              title={`Most Popular Addon #${++index}`}
                              onEdit={() => onEditCardMostPopular(addOn.id)}
                              AddonData={addOn}
                              type="most-popular"
                            ></CardComponent>
                          )}
                        </Col>
                      );
                    })}
              </CardGroup>
            </Row>
          </div>
        </>
      )}
      <div className="rl-common-content">
        <Row className="rl-table-header flex_center justify-content-between">
          <Col md="auto">
          </Col>
          {(adminRole === "owner" || adminRole === "super_admin") &&
            (
              <Col md="auto" className="text-end">
                {/* <CustomButton
                  className="me-3 rl-btn-secondary"
                  // icon={<Plus className="mx-0" />}
                  onClick={toggleModalServiceVariant}
                >
                  Add Variant
                </CustomButton> */}
                <CustomButton
                  className="rl-btn-primary"
                  onClick={() =>
                    navigate(`/admin/manage-services/manage-service/0`)
                  }
                >
                  Create Service
                </CustomButton>
              </Col>
            )}
        </Row>
        <Row className="rl-admin-table rl-custom-pagination">
          <div className="rl-tab-block">
            <TabView
              selectedTab={index}
              type="admin-discount"
              getTabIndex={setIndex}
              tabs={[
                {
                  show,
                  label: "Variant Price",
                  children: (
                    <>
                      <ServiceListTableHeader
                        onSearchComponent={productSearch}
                        control={control}
                        setValue={setValue}
                        handleChangeMarket={handleChangeMarket}
                        handleChangeSqft={handleChangeSqft}
                        marketOptions={marketOptions}
                        sqftOptions={sqftOptions}
                        setProductSearchParamData={setProductSearchParamData}
                        index={index}

                      />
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
                            noDataMessage="No products variants were found for this product"
                          />
                        </Col>
                      </Row>
                    </>
                  ),
                },
                {
                  show: show,
                  label: "Variant Time",
                  children: (
                    <>
                      <ServiceListTableHeader
                        onSearchComponent={productSearch}
                        control={control}
                        setValue={setValue}
                        handleChangeMarket={handleChangeMarket}
                        handleChangeSqft={handleChangeSqft}
                        marketOptions={marketOptions}
                        sqftOptions={sqftOptions}
                        setProductSearchParamData={setProductSearchParamData}
                        index={index}

                      />
                      <Row className="rl-admin-table rl-custom-pagination">
                        <Col className="mt-4">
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
                    </>

                  ),
                },
              ]}
            />

          </div>
        </Row>
      </div>
      <CustomModal
        showConfirmCallToAction={true}
        show={showDeleteServiceModal}
        close={toggleModalDeleteService}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle="Confirm Delete"
        size="sm"
      >
        <Modal.Body className="reset-password rl-modal rl-template-modal">
          {/* <Title className="modal-title mt-1">ADD MARKET</Title> */}
          <form>
            <Row>
              <span>Are you sure you want to delete this service variant?</span>
            </Row>
            <Row className="mb-4 mt-4 rl-modal-btn">
              <ButtonGroup className="my-1">
                <CustomButton
                  onClick={deleteServiceHandler}
                  className="btn btn-primary mx-2"
                >
                  Delete
                </CustomButton>
                <CustomButton
                  className="rl-btn-secondary btn btn-cancel mx-2"
                  onClick={toggleModalDeleteService}
                >
                  Cancel
                </CustomButton>
              </ButtonGroup>
            </Row>
          </form>
        </Modal.Body>
      </CustomModal>

      {/* create service variant modal */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showServiceVariantModal}
        close={toggleModalServiceVariant}
        footer={false}
        header={true}
        className="rl-custom-modal rl-variant-modal rl-service-variant-modal"
        headerTitle="SERVICE VARIANT"
        size="md"
      >
        <Modal.Body className="reset-password">
          <ServiceVariant onClose={toggleModalServiceVariant} />
        </Modal.Body>
      </CustomModal>
    </Container>
  );
};

export default ServiceList;
