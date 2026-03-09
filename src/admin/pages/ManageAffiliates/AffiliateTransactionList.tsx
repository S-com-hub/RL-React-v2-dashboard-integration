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
import DateCell from "../../../shared/components/Table/Cell/DateCell";
import { toTitleCase } from "../../../utils/TitleCase";
import { humanize } from "../../../utils/TextFormat";
import { AffiliateModel } from "../../models/AffiliateModel";
import { AffiliateTransactionModel } from "../../models/AffiliateTransactionModel";
import { AffiliateTransactionType } from "../../../enums/affiliate-transaction-type.enum";
import { AffiliateTransactionStatus } from "../../../enums/affiliate-transaction-status.enum";
import Affiliate from "./AffiliateForm";
import { de } from "date-fns/locale";
import { shortDate, TimestampToDate } from "../../../utils/DateFormat";

interface ManageAffiliateTransactionProps {
}
const ManageAffiliateTransactions: React.FunctionComponent<ManageAffiliateTransactionProps> = ({
}) => {
  //state
  const dispatch: Dispatch<any> = useDispatch();
  const affiliatePagination: PaginationModel = useSelector(
    (state: RootState) => state.affiliate.affiliateTransactionPagination
  );
  //navigate
  const navigate = useNavigate();

  const { affiliateId } = useParams();
  //useStates
  const [indexStateChange, setIndexStateChange] = React.useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(100);
  const [affiliateTransactionSearchParamData, setAffiliateTransactionSearchParamData] = React.useState("");
  const affiliateTransactionSearch = (e) => {
    setAffiliateTransactionSearchParamData(e.target.value);
  };
  const [currentPageAffiliateTransaction, setCurrentPageAffiliateTransaction] = React.useState<number>(1);

  const [pageDataAffiliateTransaction, setPageDataAffiliateTransaction] = React.useState({
    affiliate: null,
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });

  const [affiliateTransactionColumns] = React.useState([
    {
      Header: "id",
      accessor: "id",
      show: false,
    },
    {
        Header: "Date",
        Cell: DateCell,
        accessor: "transaction_date",
    },
    {
        Header: "Type",
        Cell: StatusCell,
        accessor: "transaction_type",
    },
    {
        Header: "Status",
        Cell: StatusCell,
        accessor: "transaction_status",
    },
    {
        Header: "Affiliate",
        accessor: "affiliate_label",
        flex: 1,
    },
    {
      Header: "Customer",
      accessor: "customer_label",
      flex: 1,
    },
    {
        Header: "Order",
        accessor: "listing_label",
        flex: 1,
    },
    {
        Header: "Credits",
        accessor: "credit_value",
    },
    {
        Header: "Credit Balance",
        accessor: "credit_balance",
    },
    {
        Header: "Description",
        accessor: "description",
    },
  ]);

  const isDebit = (data: any) => {
    switch (data.transaction_type) {
      case AffiliateTransactionType.used:
        return true;
      case AffiliateTransactionType.transfer_out:
        return true;
    default:
        return false;
    }
  };
  const getTransactionTypeLabel = (data: any) => {
    const isDebut = isDebit(data);
    switch (data.transaction_type) {
      case AffiliateTransactionType.earned:
        return "Earned Credits";
      case AffiliateTransactionType.used:
        return "Used Credits";
      case AffiliateTransactionType.transfer_in:
          return "Received Credits";
      case AffiliateTransactionType.transfer_out:
          return "Transferred Credits";
          case AffiliateTransactionType.adjustment:
          return isDebut ? "Adjustment (Debit)" : "Adjustment (Credit)";
      default:
        return "Unknown";
    }
  }
  const getAffiliate = (data: any) => {
      return data.affiliate;
  }
  const getAffiliateLabel = (data: any) => {
    const affiliate = getAffiliate(data);
    if (affiliate) {
      return `${affiliate.name} (#${affiliate.id})`;
    }
    return '';
  }
  const getCustomer = (data: any) => {
    if (data.referral) {
        return data.referral.customer;
    }
    return null;
  }
  const getCustomerLabel = (data: any) => {
    const customer = getCustomer(data);
    if (customer) {
      return `${customer.first_name || ""} ${customer.last_name || ""} (#${customer.id || ""})`;
    }
    return '';
  } 
    const getListing = (data: any) => {
        return data.listing;
    }
    const getListingLabel = (data: any) => {
        const listing = getListing(data);
        if (listing) {
            return `${listing.address || ""} (#${listing.id || ""})`;
        }
        return '';
    }
    const formatAffiliateTransactionRowData = (rawData) => {
    if (rawData) {
      const data = rawData.map((transactionData, index) => {
        const affiliate = getAffiliate(transactionData);
        const credits = transactionData.credit_value ?? 0;
        const creditBalance = transactionData.credit_balance ?? 0;
        if (transactionData) {
            const customer = getCustomer(transactionData);
            const listing = getListing(transactionData);
            const affiliate = getAffiliate(transactionData);
          return {
            id: transactionData.id,
            transaction_date: shortDate(transactionData.created_at),
            transaction_type: transactionData.transaction_type,
            transaction_type_label: getTransactionTypeLabel(transactionData),
            transaction_status: transactionData.transaction_status,
            affiliate_id: affiliate?.id,
            affiliate: affiliate,
            affiliate_label: getAffiliateLabel(transactionData),
            customer_id: customer?.id,
            customer: customer,
            customer_label: getCustomerLabel(transactionData),
            listing_id: listing?.id,
            listing: listing,
            listing_label: getListingLabel(transactionData),
            credit_value: isDebit(transactionData) ? '(' + credits + ')' : credits,
            credit_balance: creditBalance < 0 ? '(' + (-creditBalance) + ')' : creditBalance,
            description: transactionData.description ?? "",
            is_debit: isDebit(transactionData),
          };
        }
      });
      return data;
    }
  };

  React.useEffect(() => {
    setPageDataAffiliateTransaction((prevState) => ({
      ...prevState,
      rowData: [],
      isLoading: true,
    }));
    let paginationDetails: PaginationModel;;
    if (affiliateTransactionSearchParamData) {
      paginationDetails = {
        page: 1,
        limit: rowsPerPage,
      }
    } else {
      paginationDetails = {
        page: currentPageAffiliateTransaction,
        limit: rowsPerPage,
      }
    }
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      searchParams: affiliateTransactionSearchParamData,
    };
    AffiliateService.getAffiliateTransactionList(Number(affiliateId), filterModel).then(
      (response) => {
        setPageDataAffiliateTransaction({
          affiliate: response.affiliate,
          isLoading: false,
          rowData: formatAffiliateTransactionRowData(response.affiliateTransactionList),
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
  }, [currentPageAffiliateTransaction, dispatch, affiliateTransactionSearchParamData, indexStateChange]);

  React.useEffect(() => {
    if (affiliateTransactionSearchParamData) {
      setCurrentPageAffiliateTransaction(1)
    }
  }, [affiliateTransactionSearchParamData]);
  //functions
  return (
    <Container fluid>
    <Row>
        <Col md={8} lg={10}>
            <Title
                className="admin-subtitle rl-admin-heading"
                icon={<PersonBadge />}
            >
                <span className="rl-page-title">Transactions for Affiliate { (pageDataAffiliateTransaction.affiliate?.name) + ' (#' + (pageDataAffiliateTransaction.affiliate?.id) + ')'}</span>
            </Title>
        </Col>
        <Col md={4} lg={2} className="d-flex align-items-center justify-content-end">
            <ButtonGroup>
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
            <h1>List of Affiliate Transactions</h1>
          </Col>
          <Col md={3} lg={3} className="rl-table-search">
            <SearchComponent
              placeholder="Search Affiliate Transactions"
              label="affiliate_transaction_search"
              end_icon={<Search />}
              onSearchComponent={affiliateTransactionSearch}
            />
          </Col>
        </Row>

        <Row className="rl-admin-table rl-custom-pagination">
          <Col className="mt-4">
            <CustomTable
              columns={affiliateTransactionColumns}
              data={pageDataAffiliateTransaction.rowData}
              isLoading={pageDataAffiliateTransaction.isLoading}
              manualPagination={false}
              getSelectedPage={setCurrentPageAffiliateTransaction}
              totalRows={pageDataAffiliateTransaction.totalRows}
              rowsPerPage={rowsPerPage}
              currentPage={currentPageAffiliateTransaction}
            />
          </Col>
        </Row>
      </div>
    </Container>
  );
};

export default ManageAffiliateTransactions;

