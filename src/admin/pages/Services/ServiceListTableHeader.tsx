import React from 'react';
import { Row, Col } from 'react-bootstrap';
import { Search } from 'react-bootstrap-icons';
import SearchComponent from '../../../shared/components/Search/Search';
import { FormInputDropdown } from '../../../shared/components/FormComponents/FormInputDropdown';

interface ServiceListTableHeader {
  onSearchComponent: (e: React.ChangeEvent<HTMLInputElement>) => void;
  control: any;
  setValue: any;
  handleChangeMarket: () => void;
  handleChangeSqft: () => void;
  marketOptions: any[];
  sqftOptions: any[];
  setProductSearchParamData: (data: string) => void;
  index?: number;
}

const ServiceListTableHeader: React.FC<ServiceListTableHeader> = React.memo(({
  onSearchComponent,
  control,
  setValue,
  handleChangeMarket,
  handleChangeSqft,
  marketOptions,
  sqftOptions,
  setProductSearchParamData,
  index,
}) => {

  React.useEffect(() => {
    setValue("market", null);
    setValue("variant", null);
    setProductSearchParamData("")
  }, [index]);
  

return (
  <Row className="rl-table-header flex_center justify-content-between">
    <Col md="auto">
      <h1>List of Services</h1>
    </Col>
    <Col md={3} lg={3} className="rl-table-search">
      <SearchComponent
        placeholder="Search Service"
        label="service_search"
        end_icon={<Search />}
        onSearchComponent={onSearchComponent}
      />
    </Col>
    <Col md={2} className="form-group rl-dropdown-content rl-c-dropdown rl-select-noinput">
      <FormInputDropdown
        placeholder="Select Market"
        name="market"
        control={control}
        customOnChange={handleChangeMarket}
        options={marketOptions}
        setValue={setValue}
      />
    </Col>
    <Col md={2} className="form-group rl-dropdown-content rl-c-dropdown rl-select-noinput">
      <FormInputDropdown
        placeholder="Select Variant"
        name="variant"
        control={control}
        customOnChange={handleChangeSqft}
        options={sqftOptions}
        setValue={setValue}
      />
    </Col>
  </Row>
)});

export default ServiceListTableHeader;
