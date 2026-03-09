import React, { Dispatch } from "react";
import { ChargeType } from "../../../constants/Consts"
// hook-forms
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { CalcTotalSchema, FormCalcTotal } from "../Package/PlanSchema";
// redux
import { RootState } from "../../../redux/store";
import { useDispatch, useSelector } from "react-redux";
import ProductService from "../../../api/product.service";
// models
import { PackageModel } from "../../../shared/model/Package";
import { AddOnModel } from "../../../shared/model/AddOn";
import { SqftRangeModel } from "../../../shared/model/SqftRange";
import { MarketModel } from "../../../shared/model/Market";
import { PaginationModel } from "../../../shared/model/Pagination";
import { FilterModel } from "../../../shared/model/FilterModel";
import { DiscountCodeModel } from "../../models/DiscountCode";
// utils
import {
  transformNameAndIdToOption,
  transformRangeAndIdToOption,
} from "../../../utils/DropdownOptions";
import { formatSqftRange } from "../../../utils/SquareFootRangeFormat";

// ui
import { Col, Form, Row } from "react-bootstrap";
import CustomTable from "../../../shared/components/Table/CustomTable";
import PriceCell from "../../../shared/components/Table/Cell/PriceCell";
import Title from "../../../shared/components/Title/Title";
import { Chip } from "@mui/material";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import SearchComponent from "../../../shared/components/Search/Search";

import { Search } from "react-bootstrap-icons";

interface DiscountPlanViewProps {
  activePackage: PackageModel;
  onPackageSelect?: any;
}

const DiscountPlanView: React.FunctionComponent<DiscountPlanViewProps> = ({
  activePackage,
  onPackageSelect,
}) => {
  const dispatch: Dispatch<any> = useDispatch();

  const selectedDiscountCode: DiscountCodeModel = useSelector(
    (state: RootState) => state.discount.selectedDiscount
  );

  const sqftList: SqftRangeModel[] = useSelector(
    (state: RootState) => state.product.sqftList
  );

  const marketList: MarketModel[] = useSelector(
    (state: RootState) => state.market.marketList
  );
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

  React.useEffect(() => {
    if (w_variant) {
      // setValue("market", w_market);
      setActiveSqft(+w_variant);
    } else {
      setActiveSqft(null);
    }
  }, [w_variant]);
  //   dropdowns

  const [activeSqft, setActiveSqft] = React.useState<number>(null);
  const [sqftOptions, setSqftOptions] = React.useState<any>([]);
  const [marketOptions, setMarketOptions] = React.useState<any>([]);
  // table
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(20);
  const [pageData, setPageData] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });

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

  React.useEffect(() => {
    setValue(
      "market",
      selectedDiscountCode && selectedDiscountCode?.market_id?.toString()
    );
  }, []);

  const handleCellBlur = async (colData: AddOnModel) => {
    console.log("Received data from InputCell:", colData);
  };

  const columns = React.useMemo(
    () => [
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
        Header: "Price (with discount)",
        accessor: "new_price",
        className: "rl-new-price",
        flex: 1,
        show: true,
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
        disableSortBy: true,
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
      market_id: selectedDiscountCode.market_id,
      squarefoot: activeSqft && activeSqft,
      discount_id: selectedDiscountCode.id,
      customer_id: selectedDiscountCode.customer_id,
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

          // Check if discounted_price is not null and greater than 0
          if (discounted_price !== null && discounted_price > 0) {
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
        }

        setPageData({
          isLoading: false,
          rowData: formatRowData(Products),
          totalPages: response.paginationDetails.totalPages || 0,
          totalRows: response.paginationDetails.totalCount || 0,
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
    selectedDiscountCode,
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

        return {
          ala_carte_price: addOn.ala_carte_price,
          name: addOn.name,
          price: addOn.price ? addOn.price : 0,
          market: addOn.market,
          unit: unit,
          time: addOn.service_time,
          new_price: addOn.discounted_price
            ? parseInt(addOn.discounted_price)
            : null,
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
              label="Select Market"
              options={marketOptions}
              setValue={setValue}
              disabled={true}
              showEndAdornment={false}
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
    </div>
  );
};

export default DiscountPlanView;
