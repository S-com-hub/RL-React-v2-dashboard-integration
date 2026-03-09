import * as React from "react";
import { ButtonGroup, Col, Container, Form, Modal, Row } from "react-bootstrap";
import { useNavigate, Link } from "react-router-dom";
// hook forms
import { useForm, useWatch } from "react-hook-form";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { FormInputNumber } from "../../../shared/components/FormComponents/FormInputNumber";
import { FormInputAsyncSelect } from "../../../shared/components/FormComponents/FormInputAsyncSelect";
import Title from "../../../shared/components/Title/Title";
import { AffiliateModel } from "../../models/AffiliateModel";
import { AffiliateConfig } from "../../../constants/affiliate.constant";
import {
  PersonBadge,
  Search,
  PencilFill,
  X,
  ArrowLeftRight,
} from "react-bootstrap-icons";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import { useDispatch, useSelector } from "react-redux";
import {
  getAffiliateConfig,
  getAffiliateById,
  deleteAffiliate,
  transferAffiliateCredits
} from "../../../redux/affiliate/affiliate.actions";
import { selectAffiliateById } from "../../../redux/affiliate/affiliate.selectors";
import { Dispatch } from "react";
import { PaginationModel } from "../../../shared/model/Pagination";
import { MarketModel } from "../../../shared/model/Market";
import { RootState } from "../../../redux/store";
import CustomTable from "../../../shared/components/Table/CustomTable";
import SearchComponent from "../../../shared/components/Search/Search";
import { FilterModel } from "../../../shared/model/FilterModel";
import AffiliateService from "../../../api/affiliate.service";
import { FormInputDropdown } from "../../../shared/components/FormComponents/FormInputDropdown";
import StatusCell from "../../../shared/components/Table/Cell/StatusCell";
import { humanize } from "../../../utils/TextFormat";
import {
  transformNameAndIdToOption,
  transformEnumToOption
} from "../../../utils/DropdownOptions";
import { AffiliateType } from '../../../enums/affiliate-type.enum';
import { AffiliateStatus } from '../../../enums/affiliate-status.enum';
import TransferCreditModal from "../../../shared/pages/TransferCredits/TransferCreditModal";
import AdjustCreditModal from "../../../shared/pages/AdjustCredits/AdjustCreditModal";

interface ManageAffiliateProps {
  affiliateData: AffiliateModel[];
}
const ManageAffiliates: React.FunctionComponent<ManageAffiliateProps> = ({
  affiliateData,
}) => {
  //state
  const dispatch: Dispatch<any> = useDispatch();
  const affiliatePagination: PaginationModel = useSelector(
    (state: RootState) => state.affiliate.affiliatePagination
  );
  //navigate
  const navigate = useNavigate();
  // hook-forms

  const methods = useForm({});
  const { handleSubmit, control, getValues, setValue } = methods;

  //useStates
  const [indexStateChange, setIndexStateChange] = React.useState<number>(1);
  const [showAddAffiliateModal, setShowAddAffiliateModal] = React.useState(false);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(100);
  const [affiliateSearchParamData, setAffiliateSearchParamData] = React.useState("");
  const [showAffiliateDeleteModal, setShowAffiliateDeleteModal] = React.useState(false);
  const [deleteAffiliateId, setDeleteAffiliateId] = React.useState(0);
  const [marketOptions, setMarketOptions] = React.useState<any>([]);
  const [activeMarket, setActiveMarket] = React.useState<number>(null);
  const [affiliateType, setAffiliateType] = React.useState();
  const [affiliateStatus, setAffiliateStatus] = React.useState();
  const [showTransferModal, setShowTransferModal] = React.useState<boolean>(false);
  const [showAdjustmentModal, setShowAdjustmentModal] = React.useState<boolean>(false);
  const [selectedAffiliateId, setSelectedAffiliateId] = React.useState<number>(0);
  const [receivingAffiliate, setReceivingAffiliate] = React.useState<AffiliateModel | null>(null);
  const affiliateSearch = (e) => {
    setAffiliateSearchParamData(e.target.value);
  };
  const toggleModalDeleteAffiliate = React.useCallback((id) => {
    setShowAffiliateDeleteModal((v) => !v);
    setDeleteAffiliateId(id);
  }, []);
  const handleDeleteAffiliate = async () => {
    await dispatch(deleteAffiliate(deleteAffiliateId));
    setIndexStateChange(deleteAffiliateId)
    toggleModalDeleteAffiliate(deleteAffiliateId);
  }
  const selectedAffiliate: AffiliateModel = useSelector(selectAffiliateById);

  // Get affiliate config ensures that the affiliate config is current server side.  The affiliate config might
  // have been changed in Dashboard on the system parameters page. If changes were made then the cached affiliate config
  // in the API server will be stale.  The get affiliate config call ensures that a fresh copy of the config parameters are fetched
  // from the system parameters table.  The net effect is that the admin affiliate dashboard must be refreshed before any changes
  // to the affiliate system parameters have effect.

  React.useEffect(() => {
    dispatch(getAffiliateConfig())
  }, [])

  React.useEffect(() => {
    if (selectedAffiliateId > 0) {
      dispatch(getAffiliateById(selectedAffiliateId));
    }
  }, [selectedAffiliateId]);

  const [currentPageAffiliate, setCurrentPageAffiliate] = React.useState<number>(1);

  const [pageDataAffiliate, setPageDataAffiliate] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });

  const marketList: MarketModel[] = useSelector(
    (state: RootState) => state.market.marketList
  );

  const handleChangeMarket = () => {
    const market_id = getValues("market");
    setActiveMarket(+market_id);
  };

  const handleAffiliateTypeChange = (e: any) => {
    setAffiliateType(e.target.value);
  }

    const handleAffiliateStatusChange = (e: any) => {
    setAffiliateStatus(e.target.value);
  }

  const handleRecievingAffiliateChange = async (e: any) => {
    setReceivingAffiliate(e.data);
  }

  React.useEffect(() => {
    if (marketList) {
      const marketOptionsDropDown = transformNameAndIdToOption(marketList);
      setMarketOptions(marketOptionsDropDown);
    }
  }, [marketList]);

  const [affiliateColumns] = React.useState([
    {
      Header: "id",
      accessor: "id",
      show: false,
    },
    {
      Header: "Market",
      accessor: "market",
    },
    {
      Header: "Type",
      accessor: "affiliate_type",
      flex: 1,
    },
    {
      Header: "Status",
      Cell: StatusCell,
      accessor: "affiliate_status",
      flex: 1,
    },
    {
      Header: "Tier",
      Cell: StatusCell,
      accessor: "affiliate_tier",
      flex: 1,
    },
    {
      Header: "Name",
      accessor: "name",
      Cell: (props) => {
        const name = props.row.original.name;
        const customer_id = props.row.original.customer_id
        const brokerage_id = props.row.original.brokerage_id;
        const title_company_id = props.row.original.title_company_id;
        let link = '';
        if(customer_id) {
          link = `/admin/manage-users/manage-user/${customer_id}`;
        } else if (brokerage_id) {
          link = `/admin/manage-users/manage-brokerage/${brokerage_id}`;
        } else if (title_company_id) {
          link = `/admin/manage-users/manage-title-company/${title_company_id}`;
        }
        return (
          <span className="rl-table-profile-link">
            { link && <Link to={link} className="rl-table-profile-link">{ name }</Link>}
            { !link && name }
          </span>
        );
      }
    },
    {
      Header: "Email",
      accessor: "email",
    },
    {
      Header: "Referrals",
      accessor: "referral_count",
      Cell: (props) => {
        const referralCount = props.row.values.referral_count;
        const affiliateId = props.row.values.id;
        return (
          <span className="rl-table-referral-count">
            <Link to={'/admin/manage-affiliates/affiliate/' + affiliateId + '/referrals'} className="rl-table-referral-link">{ referralCount }</Link>
          </span>
        );
      },
    },
    {
      Header: "Orders",
      accessor: "order_count",
    },
    {
      Header: "Credit Balance",
      accessor: "credit_balance",
      Cell: (props) => {
        const creditBalance = props.row.values.credit_balance;
        const affiliateId = props.row.values.id;
        return (
          <span className="rl-table-referral-count">
            <Link to={'/admin/manage-affiliates/affiliate/' + affiliateId + '/transactions'} className="rl-table-transaction-link">{ creditBalance }</Link>
          </span>
        );
      },
    },
    {
      Header: "Total Order Value",
      accessor: "total_order_value",
    },
    {
      Header: "Average Order Value",
      accessor: "average_order_value",
    },
    {
      Header: "Actions",
      accessor: "actions",
      disableSortBy: true,
      Cell: (props) => {
        const rowIdx = props.row.values.id;
        return (
          <div className="rl-table-icon">
            <span className="text-muted">
              <ButtonGroup>
                <CustomButton
                  icon={<PencilFill />}
                  variant="primary"
                  onClick={() =>
                    navigate(`/admin/manage-affiliates/affiliate/${rowIdx}`)
                  }
                ></CustomButton>
                <CustomButton
                  variant="warning"
                  onClick={() => {
                    setSelectedAffiliateId(rowIdx)
                    setShowAdjustmentModal(true)
                  }}
                >Adjust Credits</CustomButton>
                <CustomButton
                  variant="warning"
                  onClick={() => {
                    setSelectedAffiliateId(rowIdx)
                    setShowTransferModal(true)
                  }}
                >Transfer Credits</CustomButton>
                {
                  <CustomButton
                    icon={<X />}
                    variant="danger"
                    className="pr-3 rl-delete-icon"
                    onClick={() => toggleModalDeleteAffiliate(rowIdx)}
                  ></CustomButton>
                }

              </ButtonGroup>
            </span>
          </div>
        );
      },
    },
  ]);

  const formatAffiliateRowData = (rawData) => {
    if (rawData) {
      const data = rawData.map((affiliateData, index) => {
        const brokerageNames = [];
        let status: string = "";
        if (affiliateData) {
          const orderCount = affiliateData.order_count ?? 0;
          const totalOrderValue = affiliateData.total_order_value ?? 0;
          const averageOrderValue = orderCount > 0 ? '$' + (totalOrderValue / orderCount).toLocaleString('en-US', {maximumFractionDigits:0}) : '$0';
          return {
            id: affiliateData.id,
            name: affiliateData.name,
            email: affiliateData.email,
            phone: affiliateData.phone,
            market: affiliateData.market
              ? affiliateData.market.name : 'N/A',
            customer_id : affiliateData.customer?.id,
            brokerage_id : affiliateData.brokerage?.id,
            title_company_id : affiliateData.title_company?.id,
            affiliate_type: humanize(affiliateData.affiliate_type),
            affiliate_status: affiliateData.affiliate_status,
            affiliate_tier: affiliateData.affiliate_tier,
            referral_count: affiliateData.referral_count ?? 0,
            order_count: orderCount,
            credit_balance: affiliateData.credit_balance ?? 0,
            credits_used: affiliateData.credits_used ?? 0,
            credits_earned: affiliateData.credits_earned ?? 0,
            credits_pending: affiliateData.credits_pending ?? 0,
            credit_cap: affiliateData.credit_cap ?? 0,
            average_order_value: averageOrderValue,
            total_order_value: '$' + totalOrderValue.toLocaleString('en-US', {maximumFractionDigits:0}),
          };
        }
      });
      return data;
    }
  };

  React.useEffect(() => {
    setPageDataAffiliate((prevState) => ({
      ...prevState,
      rowData: [],
      isLoading: true,
    }));
    let paginationDetails: PaginationModel;;
    if (affiliateSearchParamData) {
      paginationDetails = {
        page: 1,
        limit: rowsPerPage,
      }
    } else {
      paginationDetails = {
        page: currentPageAffiliate,
        limit: rowsPerPage,
      }
    }
    let filter;
    filter = {
      market: activeMarket && activeMarket,
      affiliate_type: affiliateType && affiliateType,
      affiliate_status: affiliateStatus && affiliateStatus,
    };
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      searchParams: affiliateSearchParamData,
      filterObj: filter
    };
    AffiliateService.getAffiliateList(filterModel).then(
      (response) => {
        setPageDataAffiliate({
          isLoading: false,
          rowData: formatAffiliateRowData(response.affiliateList),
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
  }, [currentPageAffiliate, dispatch, affiliateSearchParamData, indexStateChange,activeMarket, affiliateType, affiliateStatus, showAdjustmentModal, showTransferModal]);

  React.useEffect(() => {
    if (affiliateSearchParamData) {
      setCurrentPageAffiliate(1)
    }
  }, [affiliateSearchParamData]);
  //functions
  const toggleAddAffiliateModal = React.useCallback(() => {
    setShowAddAffiliateModal((v) => !v);
  }, []);
  const handleAddAffiliateButton = () => {
    navigate(`/admin/manage-affiliates/create-affiliate/0/`);
  };
  return (
    <Container fluid>
      <Title
        className="admin-subtitle rl-admin-heading"
        icon={<PersonBadge />}
      >
        <span className="rl-page-title">Affiliates</span>
      </Title>
      <div className="rl-admins-list rl-common-content mb-6">
        <Row className="rl-table-header mb-2">
          <Col md={10} className="flex_center">
            <h1>List of Affiliates</h1>
          </Col>
          <Col md={2} className="d-flex justify-content-end align-items-center">
            <CustomButton
              onClick={handleAddAffiliateButton}
              type="button"
              className="mx-2 rl-btn-primary"
            >
              Create Affiliate
            </CustomButton>
          </Col>
        </Row>
        <Row className="rl-filter-header mb-2 d-flex align-items-center">
          <Col md={3} lg={3} className="rl-table-search">
            <SearchComponent
              placeholder="Search Affiliate"
              label="affiliate_search"
              end_icon={<Search />}
              onSearchComponent={affiliateSearch}
            />
          </Col>
          <Col
            xl={3} lg={4} md={6} xs={12}
            className="form-group rl-dropdown-content rl-c-dropdown rl-select-noinput"
          >
            <FormInputDropdown
              placeholder="Select Market"
              name="market"
              control={control}
              customOnChange={handleChangeMarket}
              options={marketOptions}
              setValue={setValue}
              showEndAdornment={true}
              endAdornmentOnclick={() => {
                setActiveMarket(null);
              }}
            />
          </Col>
          <Col xl={3} lg={4} md={6} xs={12} className="form-group rl-dropdown-content rl-c-dropdown rl-select-noinput">
            <FormInputDropdown
              placeholder="Select Affiliate Type"
              name="affiliate_type"
              control={control}
              options={transformEnumToOption(AffiliateType)}
              setValue={setValue}
              customOnChange={(e) => {
                handleAffiliateTypeChange(e);
              }}
              showEndAdornment={true}
              endAdornmentOnclick={() => {
                setAffiliateType(null);
              }}
          />
          </Col>
          <Col xl={3} lg={4} md={6} xs={12} className="form-group rl-dropdown-content rl-c-dropdown rl-select-noinput">
            <FormInputDropdown
              placeholder="Select Affiliate Status"
              name="affiliate_status"
              control={control}
              options={transformEnumToOption(AffiliateStatus)}
              customOnChange={(e) => {
                handleAffiliateStatusChange(e);
              }}
              setValue={setValue}
              showEndAdornment={true}
              endAdornmentOnclick={() => {
                setAffiliateStatus(null);
              }}
            />
          </Col>
        </Row>

        <Row className="rl-admin-table rl-custom-pagination">
          <Col className="mt-4">
            <CustomTable
              columns={affiliateColumns}
              data={pageDataAffiliate.rowData}
              isLoading={pageDataAffiliate.isLoading}
              manualPagination={false}
              getSelectedPage={setCurrentPageAffiliate}
              totalRows={pageDataAffiliate.totalRows}
              rowsPerPage={rowsPerPage}
              currentPage={currentPageAffiliate}
            />
          </Col>
        </Row>
      </div>
      <CustomModal
        showConfirmCallToAction={true}
        show={showAffiliateDeleteModal}
        close={toggleModalDeleteAffiliate}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle={"CONFIRM DELETE?"}
        size="sm"
      >
        <Modal.Body className="reset-password rl-modal rl-template-modal">
          {/* <Title className="modal-title mt-1">ADD MARKET</Title> */}
          <Form className="form" autoComplete="off">
            <Row>
              <h3>
                Are you sure you want to delete this affiliate?
              </h3>
            </Row>
            <Row className="mb-4 mt-4 rl-modal-btn">
              <ButtonGroup className="my-1">
                <CustomButton
                  className="btn btn-primary rl-btn-primary mx-2"
                  onClick={handleDeleteAffiliate}
                >
                  Confirm
                </CustomButton>
                <CustomButton
                  className="btn btn-secondary rl-btn-secondary"
                  onClick={toggleModalDeleteAffiliate}
                >
                  Cancel
                </CustomButton>
              </ButtonGroup>
            </Row>
            <Row></Row>
          </Form>
        </Modal.Body>
      </CustomModal>
      {selectedAffiliate && <TransferCreditModal affiliate={selectedAffiliate} showTransferModal={showTransferModal} setShowTransferModal={setShowTransferModal} />}
      {selectedAffiliate && <AdjustCreditModal affiliate={selectedAffiliate} showAdjustCreditModal={showAdjustmentModal} setShowAdjustCreditModal={setShowAdjustmentModal} />}
    </Container>
  );
};

export default ManageAffiliates;

