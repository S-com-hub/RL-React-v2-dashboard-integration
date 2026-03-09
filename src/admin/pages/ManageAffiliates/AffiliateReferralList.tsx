import * as React from "react";
import { Button, ButtonGroup, Col, Container, Form, Modal, Row } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import CustomButton from "../../../shared/components/Button/CustomButton";
import Title from "../../../shared/components/Title/Title";
import {
  PersonBadge,
  Search,
  PencilFill,
  X,
} from "react-bootstrap-icons";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "react";
import { PaginationModel } from "../../../shared/model/Pagination";
import { AffiliateReferralModel } from "../../models/AffiliateReferralModel";
import { RootState } from "../../../redux/store";
import CustomTable from "../../../shared/components/Table/CustomTable";
import SearchComponent from "../../../shared/components/Search/Search";
import { FilterModel } from "../../../shared/model/FilterModel";
import AffiliateService from "../../../api/affiliate.service";
import StatusCell from "../../../shared/components/Table/Cell/StatusCell";
import { toTitleCase } from "../../../utils/TitleCase";
import { humanize } from "../../../utils/TextFormat";
import { AffiliateModel } from "../../models/AffiliateModel";
import {
  createAffiliateReferral,
  deleteAffiliateReferral,
  updateAffiliateReferral,
} from "../../../redux/affiliate/affiliate.actions";
import { FormInputAsyncSelect } from "../../../shared/components/FormComponents/FormInputAsyncSelect";
import { useForm } from "react-hook-form";
import { set } from "lodash";

interface ManageAffiliateReferralProps {
}
const ManageAffiliateReferrals: React.FunctionComponent<ManageAffiliateReferralProps> = ({
}) => {
  //state
  const dispatch: Dispatch<any> = useDispatch();
  const affiliatePagination: PaginationModel = useSelector(
    (state: RootState) => state.affiliate.affiliateReferralPagination
  );
  //navigate
  const navigate = useNavigate();

  const methods = useForm<AffiliateReferralModel>({
  });
  const { handleSubmit, control, reset, setValue, getValues } = methods;

  const { affiliateId } = useParams();
  //useStates
  const [indexStateChange, setIndexStateChange] = React.useState<number>(1);
  const [refreshCount, setRefreshCount] = React.useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(100);
  const [affiliateReferralSearchParamData, setAffiliateReferralSearchParamData] = React.useState("");
  const [showAffiliateReferralDeleteModal, setShowAffiliateReferralDeleteModal] = React.useState(false);
  const [showAffiliateReferralUpdateModal, setShowAffiliateReferralUpdateModal] = React.useState(false);
  const [showAffiliateReferralCreateModal, setShowAffiliateReferralCreateModal] = React.useState(false);
  const [deleteAffiliateReferralId, setDeleteAffiliateReferralId] = React.useState(0);
  const [updateAffiliateReferralId, setUpdateAffiliateReferralId] = React.useState(0);
  const [newAffiliateId, setNewAffiliateId] = React.useState<number>(0);
  const [newCustomerId, setNewCustomerId] = React.useState<number>(0);
  const affiliateReferralSearch = (e) => {
    setAffiliateReferralSearchParamData(e.target.value);
  };
  const toggleModalUpdateAffiliateReferral = React.useCallback((id) => {
    setShowAffiliateReferralUpdateModal((v) => !v);
    setUpdateAffiliateReferralId(id);
  }, []);
  const toggleModalCreateAffiliateReferral = React.useCallback(() => {
    setShowAffiliateReferralCreateModal((v) => !v);
    setUpdateAffiliateReferralId(0);
  }, []);
  const toggleModalDeleteAffiliateReferral = React.useCallback((id) => {
    setShowAffiliateReferralDeleteModal((v) => !v);
    setDeleteAffiliateReferralId(id);
  }, []);
  const handleUpdateAffiliateReferral = async () => {
    await dispatch(updateAffiliateReferral(updateAffiliateReferralId, { affiliate_id: newAffiliateId } as AffiliateReferralModel));
    setIndexStateChange(updateAffiliateReferralId)
    toggleModalUpdateAffiliateReferral(updateAffiliateReferralId);
  }
  const handleCreateAffiliateReferral = async () => {
    await dispatch(createAffiliateReferral({ affiliate_id: Number(affiliateId), customer_id: Number(newCustomerId) } as AffiliateReferralModel));
    setRefreshCount(refreshCount + 1);
    toggleModalCreateAffiliateReferral();
  }
  const handleDeleteAffiliateReferral = async () => {
    await dispatch(deleteAffiliateReferral(deleteAffiliateReferralId));
    setIndexStateChange(deleteAffiliateReferralId)
    toggleModalDeleteAffiliateReferral(deleteAffiliateReferralId);
  }
  const [currentPageAffiliateReferral, setCurrentPageAffiliateReferral] = React.useState<number>(1);

  const [pageDataAffiliateReferral, setPageDataAffiliateReferral] = React.useState({
    affiliate: null,
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });

  const [affiliateReferralColumns] = React.useState([
    {
      Header: "id",
      accessor: "id",
      show: false,
    },
    {
      Header: "Customer",
      accessor: "customer_label",
      flex: 1,
    },
    {
      Header: "Status",
      Cell: StatusCell,
      accessor: "referral_status",
      flex: 1,
    },
    {
      Header: "Milestone",
      Cell: StatusCell,
      accessor: "affiliate_milestone",
      flex: 1,
    },
    {
      Header: "# of Orders",
      accessor: "order_count",
    },
    {
      Header: "Credits Earned",
      accessor: "credits_earned",
    },
    {
      Header: "Credits Pending",
      accessor: "credits_pending",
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
                    onClick={() => toggleModalUpdateAffiliateReferral(rowIdx)}
                ></CustomButton>
                {
                  <CustomButton
                    icon={<X />}
                    variant="danger"
                    className="pr-3 rl-delete-icon"
                    onClick={() => toggleModalDeleteAffiliateReferral(rowIdx)}
                  ></CustomButton>
                }

              </ButtonGroup>
            </span>
          </div>
        );
      },
    },
  ]);

  const formatAffiliateReferralRowData = (rawData) => {
    if (rawData) {
      const data = rawData.map((affiliateReferralData, index) => {
        const brokerageNames = [];
        let status: string = "";
        if (affiliateReferralData) {
          const orders = affiliateReferralData.order_count ?? 0;
          const totalOrderValue = affiliateReferralData.total_order_value ?? 0;
          const averageOrderValue = orders > 0 ? '$' + (totalOrderValue / orders).toLocaleString('en-US', {maximumFractionDigits:0}) : '$0';
          return {
            id: affiliateReferralData.id,
            customer_id: affiliateReferralData.customer_id,
            customer: affiliateReferralData.customer,
            customer_label: `` + (affiliateReferralData.customer?.first_name || "") + " " + (affiliateReferralData.customer?.last_name || "") + ` (#${affiliateReferralData.customer?.id || ""})`,
            registered_date: affiliateReferralData.registered_date,
            first_order_date: affiliateReferralData.first_order_date,
            order_count: orders,
            credits_earned: affiliateReferralData.credits_earned,
            credits_pending: affiliateReferralData.credits_pending,
            average_order_value: averageOrderValue,
            total_order_value: '$' + totalOrderValue.toLocaleString('en-US', {maximumFractionDigits:0}),
            referral_status: affiliateReferralData.referral_status,
            affiliate_milestone: affiliateReferralData.referral_milestone,
          };
        }
      });
      return data;
    }
  };

  React.useEffect(() => {
    setPageDataAffiliateReferral((prevState) => ({
      ...prevState,
      rowData: [],
      isLoading: true,
    }));
    let paginationDetails: PaginationModel;;
    if (affiliateReferralSearchParamData) {
      paginationDetails = {
        page: 1,
        limit: rowsPerPage,
      }
    } else {
      paginationDetails = {
        page: currentPageAffiliateReferral,
        limit: rowsPerPage,
      }
    }
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      searchParams: affiliateReferralSearchParamData,
    };
    AffiliateService.getAffiliateReferralList(Number(affiliateId), filterModel).then(
      (response) => {
        setPageDataAffiliateReferral({
          affiliate: response.affiliate,
          isLoading: false,
          rowData: formatAffiliateReferralRowData(response.affiliateReferralList),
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
  }, [currentPageAffiliateReferral, dispatch, affiliateReferralSearchParamData, indexStateChange, refreshCount]);

  React.useEffect(() => {
    if (affiliateReferralSearchParamData) {
      setCurrentPageAffiliateReferral(1)
    }
  }, [affiliateReferralSearchParamData]);

  const handleAffiliateReferralChange = (e: any) => {
    const newAffiliateId = e === null ? null : e.value;
    setNewAffiliateId(newAffiliateId);
    setValue("affiliate_id", newAffiliateId);
  };

  const handleCustomerReferralChange = (e: any) => {
    const newCustomerId = e === null ? null : e.value;
    setNewCustomerId(newCustomerId);
    setValue("customer_id", newCustomerId);
  };
  //functions
  return (
    <Container fluid>
    <Row>
        <Col md={8} lg={10}>
            <Title
                className="admin-subtitle rl-admin-heading"
                icon={<PersonBadge />}
            >
                <span className="rl-page-title">Customer Referrals for Affiliate { (pageDataAffiliateReferral.affiliate?.name) + ' (#' + (pageDataAffiliateReferral.affiliate?.id) + ')'}</span>
            </Title>
        </Col>
        <Col md={4} lg={2} className="d-flex align-items-center justify-content-end">
            <ButtonGroup>
                <CustomButton
                  onClick={toggleModalCreateAffiliateReferral}
                  type="button"
                  className="mx-2 rl-btn-primary"
                >
                  Create Referral
                </CustomButton>
                <CustomButton
                    className=""
                    variant="secondary"
                    onClick={() => { navigate(-1);}}>
                        Back
                </CustomButton>
            </ButtonGroup>
        </Col>
    </Row>
      <div className="rl-admins-list rl-common-content mb-6">
        <Row className="rl-table-header mb-4">
          <Col md="auto" className="flex_center">
            <h1>List of Affiliate Referrals</h1>
          </Col>
          <Col md={3} lg={3} className="rl-table-search">
            <SearchComponent
              placeholder="Search Affiliate"
              label="affiliate_search"
              end_icon={<Search />}
              onSearchComponent={affiliateReferralSearch}
            />
          </Col>
        </Row>

        <Row className="rl-admin-table rl-custom-pagination">
          <Col className="mt-4">
            <CustomTable
              columns={affiliateReferralColumns}
              data={pageDataAffiliateReferral.rowData}
              isLoading={pageDataAffiliateReferral.isLoading}
              manualPagination={false}
              getSelectedPage={setCurrentPageAffiliateReferral}
              totalRows={pageDataAffiliateReferral.totalRows}
              rowsPerPage={rowsPerPage}
              currentPage={currentPageAffiliateReferral}
            />
          </Col>
        </Row>
      </div>
      <CustomModal
        showConfirmCallToAction={true}
        show={showAffiliateReferralUpdateModal}
        close={toggleModalUpdateAffiliateReferral}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle={"Edit Affiliate Referral"}
        size="sm"
      >
        <Modal.Body className="reset-password rl-modal rl-template-modal">
          <Form className="form" autoComplete="off">
            <Row className="rl-dropdown-content">
              <Col className="form-group select-agent rl-dropdown-select  rl-dropdown-content rl-dropdown-option rl-dropdown-custom select-agent mb-3">
                <FormInputAsyncSelect
                  label="Affiliate"
                  name="affiliate"
                  control={control}
                  type="affiliate"
                  customOnChange={(e) => handleAffiliateReferralChange(e)}
                />
              </Col>
            </Row>
            <Row className="mb-4 mt-4 rl-modal-btn">
              <ButtonGroup className="my-1">
                <CustomButton
                  className="btn btn-primary rl-btn-primary mx-2"
                  onClick={handleUpdateAffiliateReferral}
                >
                  Confirm
                </CustomButton>
                <CustomButton
                  className="btn btn-secondary rl-btn-secondary"
                  onClick={toggleModalUpdateAffiliateReferral}
                >
                  Cancel
                </CustomButton>
              </ButtonGroup>
            </Row>
          </Form>
        </Modal.Body>
      </CustomModal>
      <CustomModal
        showConfirmCallToAction={true}
        show={showAffiliateReferralCreateModal}
        close={toggleModalCreateAffiliateReferral}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle={"Create Affiliate Referral"}
        size="sm"
      >
        <Modal.Body className="reset-password rl-modal rl-template-modal">
          <Form className="form" autoComplete="off">
            <Row className="rl-dropdown-content">
              <Col className="form-group select-agent rl-dropdown-select  rl-dropdown-content rl-dropdown-option rl-dropdown-custom select-agent mb-3">
                <FormInputAsyncSelect
                  label="Agent"
                  name="agent"
                  control={control}
                  type="agent"
                  customOnChange={(e) => handleCustomerReferralChange(e)}
                />
              </Col>
            </Row>
            <Row className="mb-4 mt-4 rl-modal-btn">
              <ButtonGroup className="my-1">
                <CustomButton
                  className="btn btn-primary rl-btn-primary mx-2"
                  onClick={handleCreateAffiliateReferral}
                >
                  Confirm
                </CustomButton>
                <CustomButton
                  className="btn btn-secondary rl-btn-secondary"
                  onClick={toggleModalCreateAffiliateReferral}
                >
                  Cancel
                </CustomButton>
              </ButtonGroup>
            </Row>
          </Form>
        </Modal.Body>
      </CustomModal>
      <CustomModal
        showConfirmCallToAction={true}
        show={showAffiliateReferralDeleteModal}
        close={toggleModalDeleteAffiliateReferral}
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
                Are you sure you want to delete this affiliate referral?
              </h3>
            </Row>
            <Row className="mb-4 mt-4 rl-modal-btn">
              <ButtonGroup className="my-1">
                <CustomButton
                  className="btn btn-primary rl-btn-primary mx-2"
                  onClick={handleDeleteAffiliateReferral}
                >
                  Confirm
                </CustomButton>
                <CustomButton
                  className="btn btn-secondary rl-btn-secondary"
                  onClick={toggleModalDeleteAffiliateReferral}
                >
                  Cancel
                </CustomButton>
              </ButtonGroup>
            </Row>
            <Row></Row>
          </Form>
        </Modal.Body>
      </CustomModal>
    </Container>
  );
};

export default ManageAffiliateReferrals;

