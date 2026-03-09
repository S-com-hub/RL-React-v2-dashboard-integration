import { FormControl, FormHelperText, InputLabel } from "@mui/material";
import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { AsyncPaginate } from "react-select-async-paginate";
import BrokerageService from "../../../api/brokerage.service";
import ProductService from "../../../api/product.service";
import UserService from "../../../api/user.service";
import AffiliateService from "../../../api/affiliate.service";
import {
  transformNameAndIdToOption,
  transformNameAndIdToOptionWithEmail,
  transformNameAndIdToOptionWithEmailBro,
  transformAffiliateToOption
} from "../../../utils/DropdownOptions";
import { FilterModel } from "../../model/FilterModel";
import { PaginationModel } from "../../model/Pagination";
import { FormInputProps } from "./FormInputProps";

export const FormInputAsyncSelect: React.FC<FormInputProps> = ({
  name,
  loadOptions,
  control,
  label,
  placeholder,
  disabled,
  defaultValue,
  setValue,
  filter,
  onChange,
  onBlur,
  showEndAdornment=true,
  customOnChange,
  type,
  addNewOption,
}) => {
  const [filterBy, setFilterBy] = useState({});

  useEffect(() => {
    setFilterBy(filter);
  }, [filter]);

  const dropDownLoadOptions = async (
    search: any,
    loadedOptions: unknown[],
    { page }
  ) => {
    const paginationDetails: PaginationModel = {
      page: page,
      limit: 10,
    };
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      searchParams: search,
      filterObj: filterBy,
    };

    let response: any;
    let chunkOptions: any;

    if (type === "brokerage") {
      response = await BrokerageService.getBrokerageList(filterModel);
      const brokerageChunk = response.brokerageList;
      chunkOptions = transformNameAndIdToOptionWithEmailBro(brokerageChunk);
      if( addNewOption && page == 1) {
        chunkOptions.unshift({
          value: 0,
          label: "Add New..."
        })
      }
    }
    if (type === "withBrokerageOther") {
      response = await BrokerageService.getBrokerageList(filterModel);
      const brokerageChunk = response.brokerageList;
      chunkOptions = transformNameAndIdToOptionWithEmailBro(brokerageChunk);
      if (page == 1) {
        chunkOptions.unshift({
          value: 0,
          label: "Add New..."
        })
      }
    }
    if (type === "title-company") {
      response = await UserService.getTitleCompaniesList(filterModel);
      const titleChunk = response.titleCompanyList;
      chunkOptions = transformNameAndIdToOption(titleChunk);
      if( addNewOption && page == 1) {
        chunkOptions.unshift({
          value: null,
          label: "Add New"
        })
      }
    }

    if (type === "agent") {
      response = await UserService.getUserList(filterModel);
      const agentChunk = response.userList;
      chunkOptions = transformNameAndIdToOptionWithEmail(agentChunk);
    }

    if (type === "affiliate") {
      response = await AffiliateService.getAffiliateList(filterModel);
      const affiliateChunk = response.affiliateList;
      chunkOptions = transformAffiliateToOption(affiliateChunk);
    }

    if (type === "product") {
      response = await ProductService.getProductList(filterModel);
      const productChunk = response.productsList;

      chunkOptions = transformNameAndIdToOption(productChunk);
    }

    const totalPages = response.paginationDetails.totalPages;
    let more: boolean = true;
    if (totalPages > page - 1) {
      more = true;
    } else {
      more = false;
    }
    return {
      options: chunkOptions,
      hasMore: more,
      additional: {
        page: page + 1,
      },
    };
  };
  const customStyles = {
    control: (provided, state) => ({
      ...provided,
      height: '4.2rem'
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isFocused ? '#1474be' : '#FFFFFF',
      color: state.isFocused ? '#FFFFFF' : '#333333',
    }),
  }
  return (
    <FormControl size={"medium"} fullWidth className="mb-3">
      <InputLabel htmlFor="name">{label}</InputLabel>
      <Controller
        control={control}
        name={name}
        render={({ field: { value, onChange }, fieldState: { error }, }) => (
          <> <AsyncPaginate
            isDisabled={disabled}
            className={error ? "rl-dropdown-list rl-list-error" : "rl-dropdown-list"}
            value={value}
            isClearable={showEndAdornment}
            styles={customStyles}
            loadOptions={dropDownLoadOptions}
            onChange={(e) => {
              onChange(e);
              customOnChange ? customOnChange(e) : undefined;
            }}
            placeholder={placeholder}
            additional={{
              page: 1,
            }}
          />
            <FormHelperText className="rl-error-message">
              {error ? (
                error.message
              ) : (
                <span style={{ visibility: "hidden" }}>hidden</span>
              )}
            </FormHelperText>
          </>
        )}
      />
    </FormControl>
  );
};
