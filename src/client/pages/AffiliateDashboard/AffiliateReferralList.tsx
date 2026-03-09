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
import { AffiliateReferralModel } from "../../../admin/models/AffiliateReferralModel";
import { RootState } from "../../../redux/store";
import CustomTable from "../../../shared/components/Table/CustomTable";
import SearchComponent from "../../../shared/components/Search/Search";
import { FilterModel } from "../../../shared/model/FilterModel";
import AffiliateService from "../../../api/affiliate.service";
import StatusCell from "../../../shared/components/Table/Cell/StatusCell";
import DateCell from "../../../shared/components/Table/Cell/DateCell";
import { toTitleCase } from "../../../utils/TitleCase";
import { humanize } from "../../../utils/TextFormat";
import { AffiliateModel } from "../../../admin/models/AffiliateModel";
import { shortDate, TimestampToDate } from "../../../utils/DateFormat";

interface AffiliateReferralProps {
  affiliate: AffiliateModel;
}

const AffiliateReferrals: React.FunctionComponent<AffiliateReferralProps> = ({
  affiliate
}) => {
  //state
  const dispatch: Dispatch<any> = useDispatch();
  const affiliatePagination: PaginationModel = useSelector(
    (state: RootState) => state.affiliate.affiliateReferralPagination
  );
  //navigate
  const navigate = useNavigate();

  //useStates
  const [indexStateChange, setIndexStateChange] = React.useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(6);
  const [affiliateReferralSearchParamData, setAffiliateReferralSearchParamData] = React.useState("");
  const affiliateReferralSearch = (e) => {
    setAffiliateReferralSearchParamData(e.target.value);
  };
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
      Header: "Last Order Date",
      Cell: DateCell,
      accessor: "last_order_date",
    },
    {
      Header: "Credits Earned",
      accessor: "credits_earned",
    },
  ]);

  const formatAffiliateReferralRowData = (rawData) => {
    if (rawData) {
      const data = rawData.map((affiliateReferralData, index) => {
        const brokerageNames = [];
        let status: string = "";
        if (affiliateReferralData) {
          const orders = affiliateReferralData.order_count ?? 0;
          const totalOrderValue = affiliateReferralData.total_order_value ?? '$0.00';
          const averageOrderValue = orders > 0 ? '$' + (totalOrderValue / orders).toLocaleString('en-US', {maximumFractionDigits:0}) : '$0.00';
          return {
            id: affiliateReferralData.id,
            customer_id: affiliateReferralData.customer_id,
            customer: affiliateReferralData.customer,
            customer_label: `` + (affiliateReferralData.customer?.first_name || "") + " " + (affiliateReferralData.customer?.last_name || "") + ` (#${affiliateReferralData.customer?.id || ""})`,
            registered_date: affiliateReferralData.registered_date,
            first_order_date: affiliateReferralData.first_order_data ? shortDate(affiliateReferralData.first_order_date) : 'N/A',
            last_order_date: affiliateReferralData.last_order_date ? shortDate(affiliateReferralData.last_order_date) : 'N/A',
            credits_earned: affiliateReferralData.credits_earned,
            order_count: orders,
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
    AffiliateService.getAffiliateReferralList(affiliate.id, filterModel).then(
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
  }, [currentPageAffiliateReferral, dispatch, affiliateReferralSearchParamData, indexStateChange]);

  React.useEffect(() => {
    if (affiliateReferralSearchParamData) {
      setCurrentPageAffiliateReferral(1)
    }
  }, [affiliateReferralSearchParamData]);
  //functions
  return (
    <Container fluid>
      <div className="rl-admins-list rl-common-content mb-6">
        <Row className="rl-table-header mb-4">
          <Col md="auto" className="flex_center">
            <h1>List of Affiliate Referrals</h1>
          </Col>
          <Col md={3} lg={3} className="rl-table-search">
            <SearchComponent
              placeholder="Search Referrals"
              label="referral_search"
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
    </Container>
  );
};

export default AffiliateReferrals;

