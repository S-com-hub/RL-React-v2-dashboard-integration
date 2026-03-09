import React, { Dispatch } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ChargeType } from "../../../constants/Consts"
// hook forms
import { useForm, useWatch } from "react-hook-form";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import ProductService from "../../../api/product.service";
import { selectCurrentUserRole } from "../../../redux/auth/auth.selectors";
// utils
import { formatSqftRange } from "../../../utils/SquareFootRangeFormat";
import {
  transformNameAndIdToOption,
  transformRangeAndIdToOption,
} from "../../../utils/DropdownOptions";

// models
import { PaginationModel } from "../../../shared/model/Pagination";
import { FilterModel } from "../../../shared/model/FilterModel";
import { SqftRangeModel } from "../../../shared/model/SqftRange";
import { DiscountCodeModel } from "../../models/DiscountCode";
// ui
import SearchComponent from "../../../shared/components/Search/Search";
import CustomTable from "../../../shared/components/Table/CustomTable";
import { Col, Container, Row } from "react-bootstrap";
import { Search } from "react-bootstrap-icons";
import PriceCell from "../../../shared/components/Table/Cell/PriceCell";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import { MarketModel } from "../../../shared/model/Market";
import VisibilityCell from "../../../shared/components/Table/Cell/VisibilityCell";
import InputCell from "../../../shared/components/Table/Cell/InputCell";
import { AddOnModel } from "../../../shared/model/AddOn";

interface DiscountServiceVariantViewProps {}
const DiscountServiceVariantView: React.FunctionComponent<
  DiscountServiceVariantViewProps
> = () => {
  // store

  const sqftList: SqftRangeModel[] = useSelector(
    (state: RootState) => state.product.sqftList
  );

  const selectedDiscountCode: DiscountCodeModel = useSelector(
    (state: RootState) => state.discount.selectedDiscount
  );
  const marketList: MarketModel[] = useSelector(
    (state: RootState) => state.market.marketList
  );

  const adminRole = useSelector(selectCurrentUserRole);
  const dispatch: Dispatch<any> = useDispatch();

  // navigate
  let navigate = useNavigate();
  let location = useLocation();

  // hook-forms
  const methods = useForm({});
  const { handleSubmit, control, getValues, setValue } = methods;

  const w_variant = useWatch({
    control,
    name: "variant",
  });

  React.useEffect(() => {
    if (w_variant) {
      // setValue("market", w_market);
      setActiveSqft(w_variant);
    } else {
      setActiveSqft(null);
    }
  }, [w_variant]);

  //  useState
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(20);
  const [pageData, setPageData] = React.useState<any>({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });

  const [productSearchParamData, setProductSearchParamData] =
    React.useState("");

  const [activeSqft, setActiveSqft] = React.useState<number>();
  const [marketOptions, setMarketOptions] = React.useState<any>([]);
  const [sqftOptions, setSqftOptions] = React.useState<any>([]);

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
        Footer: (info) => {
          return <> {w_variant && <>Totals </>}</>;
        },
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
        Header: "Price (with discount)",
        accessor: "new_price",
        flex: 1,
        Cell: PriceCell,
        Footer: (info) => {
          // Only calculate total visits if rows change
          const total = React.useMemo(
            () =>
              info.rows.reduce(
                (sum, row) => parseInt(row.values.new_price) + sum,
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
    ],
    []
  );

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
          name: addOn.name,
          price: parseInt(addOn.price),
          id: addOn.product_id,
          market: addOn.market && addOn.market.name,
          unit,
          product_variant_id: addOn.id,
          new_price: addOn.discounted_price
            ? parseInt(addOn.discounted_price)
            : null,
        };
      });

      return data;
    }
  };

  // update react table accordingly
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

    let variant_now = getValues("variant");
    if (variant_now) {
    } else {
      setActiveSqft(null);
    }
    let filter;
    filter = {
      market: selectedDiscountCode.market_id,
      squarefoot: activeSqft && activeSqft,
      discount_id: selectedDiscountCode.id,
    };
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      searchParams: productSearchParamData,
      filterObj: filter,
    };
    ProductService.getProductVarientList(filterModel).then(
      (response) => {
        const Products: AddOnModel[] = [];
        const resArr = response.productsVarientList
          ? response.productsVarientList
          : [];

        for (let i = 0; i < resArr.length; i++) {
          let {
            id,
            price,
            product_id,
            service_time,
            flat_rate,
            per_photo,
            market,
            squarefoot_id,
          } = resArr[i];

          let discounted_price: number | null;
          if (
            resArr[i].product_variant_discount &&
            resArr[i].product_variant_discount.length > 0
          ) {
            const discountCodeExsist = resArr[i].product_variant_discount.find(
              (discount) => discount.discount_id == filter.discount_id
            );

            if (discountCodeExsist) {
              discounted_price = discountCodeExsist.price;
            }
          } else {
            discounted_price = null;
          }

          // Check if discounted_price is not null and greater than 0
          if (discounted_price !== null && discounted_price > 0) {
            let { code, name } = resArr[i].product;

            let { square_foot_range, min_range, max_range } =
              resArr[i].squarefoot != null && resArr[i].squarefoot;

            let Product: AddOnModel = {
              product_variant_id: id,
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
        }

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
    productSearchParamData,
    selectedDiscountCode,
    activeSqft,
    w_variant,
  ]);

  React.useEffect(() => {
    setValue(
      "market",
      selectedDiscountCode && selectedDiscountCode.market_id.toString()
    );
  }, []);

  React.useEffect(() => {
    if (productSearchParamData) {
      setCurrentPage(1);
    }
  }, [productSearchParamData]);

  // product search
  const productSearch = (e: any) => {
    setProductSearchParamData(e.target.value);
  };

  const handleChangeSqft = () => {
    const squarefoot_id = getValues("variant");
    setActiveSqft(+squarefoot_id);
  };

  React.useEffect(() => {
    if (marketList) {
      const marketOptionsDropDown = transformNameAndIdToOption(marketList);
      setMarketOptions(marketOptionsDropDown);
    }
  }, [marketList]);

  React.useEffect(() => {
    if (sqftList) {
      let per_photo = {
        id: 800,
        square_foot_range: ChargeType.PER_PHOTO,
      };

      let flat_rate = {
        id: 900,
        square_foot_range: ChargeType.FLAT_RATE,
      };

      sqftList.push(per_photo);
      sqftList.push(flat_rate);

      const sqftOptionsDropDown = transformRangeAndIdToOption(sqftList);
      setSqftOptions(sqftOptionsDropDown);
    }
  }, [sqftList, dispatch]);

  return (
    <Container fluid className="rl-service-section">
      <div className="rl-common-content">
        <Row className="rl-table-header flex_center justify-content-between">
          <Col md={3} lg={3} className={`rl-table-search rl-tab-service`}>
            <SearchComponent
              placeholder="Search Service"
              label="service_search"
              end_icon={<Search />}
              onSearchComponent={productSearch}
            />
          </Col>
          <Col
            md={2}
            className="form-group rl-dropdown-content rl-c-dropdown rl-select-noinput"
          >
            <FormInputDropdown
              disabled={true}
              placeholder="Select Market"
              name="market"
              control={control}
              showEndAdornment={false}
              options={marketOptions}
              setValue={setValue}
            />
          </Col>
          <Col
            md={2}
            className="form-group rl-dropdown-content rl-c-dropdown rl-select-noinput"
          >
            <FormInputDropdown
              placeholder="Select Variant"
              name="variant"
              control={control}
              options={sqftOptions}
              customOnChange={handleChangeSqft}
              setValue={setValue}
            />
          </Col>
        </Row>
        {/* )} */}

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
              noDataMessage="No products variants were found for this product"
            />
          </Col>
        </Row>
      </div>
    </Container>
  );
};

export default DiscountServiceVariantView;
