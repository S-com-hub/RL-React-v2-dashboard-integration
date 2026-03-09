import React, { Dispatch } from "react";
import { useLocation, useNavigate } from "react-router-dom";
// redux
import { useDispatch, useSelector } from "react-redux";
import { getCurrentUserRole } from "../../../redux/auth/auth.actions";
import {
  selectAdmin,
  selectCurrentUserRole,
} from "../../../redux/auth/auth.selectors";
import { getAdminById, getAdminList } from "../../../redux/admin/admin.actions";
import {
  selectAdminById,
  selectAdminList,
} from "../../../redux/admin/admin.selectors";
// utils
// ui
import SearchComponent from "../../../shared/components/Search/Search";
import Title from "../../../shared/components/Title/Title";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { Col, Container, Row, Image, ButtonGroup } from "react-bootstrap";
import { PencilFill, Search } from "react-bootstrap-icons";
import { MenuItem, Select } from "@mui/material";
import { PaginationModel } from "../../../shared/model/Pagination";
import CustomTable from "../../../shared/components/Table/CustomTable";
import { splitOnSpace } from "../../../utils/Split";
import { FilterModel } from "../../../shared/model/FilterModel";
import AdminService from "../../../api/admin.service";
import StatusCell from "../../../shared/components/Table/Cell/StatusCell";
import { formatPhoneNumber } from "../../../utils/Validations";
import RoleCell from "../../../shared/components/Table/Cell/RoleCell";
import { getMarketList } from "../../../redux/market/market.actions";
import { removeUnderscore } from "../../../utils/TextFormat";
import { getSqftList } from "../../../redux/product/product.actions";

interface AdminDashboardProps { }

const AdminDashboard: React.FunctionComponent<AdminDashboardProps> = () => {
  // state
  const dispatch: Dispatch<any> = useDispatch();
  const location = useLocation();
  const currentUserRole = useSelector(selectCurrentUserRole);
  const admin = useSelector(selectAdmin);
  const adminList = useSelector(selectAdminList);
  const currentAdmin = useSelector(selectAdminById);
  const userId = admin && admin.id;
  React.useEffect(() => {
    if (admin && userId) {
      dispatch(getAdminById(userId));
    }
    dispatch(getCurrentUserRole());
  }, []);

  // navigate
  let navigate = useNavigate();
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(100);
  const [pageData, setPageData] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });
  const [activeFilterState, setActiveFilterState] = React.useState("");

  const handleChange = (event) => {
    setActiveFilterState(event.target.value as string);
  };
  const columns = [
    {
      Header: " id",
      accessor: "id",
      show: false,
    },
    {
      Header: " First Name",
      accessor: "firstName",
      // flex: 1,
    },
    {
      Header: "Last Name",
      accessor: "lastName",
      // flex: 1,
    },

    {
      Header: "Phone",
      accessor: "phone",
      // flex: 1,
    },
    {
      Header: "Username",
      accessor: "username",
      // flex: 1,
    },
    {
      Header: "Type",
      accessor: "type",
      // flex: 1,
      Cell: RoleCell,
      disableSortBy:
        currentUserRole && currentUserRole === "super_admin" ? true : false,
    },
    {
      Header: (
        <>
          <div className="rl-status-dropdown">
            <p>Status</p>
            <div className="">
              <Select
                className="rl-status-filter"
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={activeFilterState}
                label="Status"
                onChange={handleChange}
              >
                <MenuItem value={0}>Active</MenuItem>
                <MenuItem value={1}>Inactive</MenuItem>
                <MenuItem value={null}>Clear</MenuItem>
              </Select>
            </div>
          </div>
        </>
      ),
      accessor: "status",
      disableSortBy: true,
      Cell: StatusCell,
      // flex: 1,
    },
    {
      Header: "Edit",
      accessor: "actions",
      disableSortBy: true,
      Cell: (props) => {
        const rowIdx = props.row.values;
        return (
          <div className="rl-table-icon">
            <span className="text-muted">
              <ButtonGroup>
                <CustomButton
                  icon={<PencilFill />}
                  onClick={() => handleAdminEdit(rowIdx.id)}
                ></CustomButton>
              </ButtonGroup>
            </span>
          </div>
        );
      },
      // flex: 1,
    },
  ];

  const formatRowData = (rawData) => {
    if (rawData) {
      const data = rawData.map((adminData) => {
        let status: string = "";
        if (!adminData.is_disabled) {
          status = "Active";
        } else {
          status = "Inactive";
        }
        return {
          id: adminData.id,
          firstName: splitOnSpace(adminData.name)[0],
          lastName: splitOnSpace(adminData.name)[1],
          phone: formatPhoneNumber(adminData.personal_phone),
          username: adminData.username,
          password: adminData.password,
          type: adminData.admin_roles[0].role,
          status: status,
        };
      });

      return data;
    }
  };

  const handleAdminEdit = (adminId) => {
    navigate(`/admin/admin-dashboard/manage-admin/${adminId}`);
  };
  const [adminSearchParamData, setAdminSearchParamData] = React.useState("");

  const adminSearch = (e) => {
    setCurrentPage(1);
    setAdminSearchParamData(e.target.value);
  };

  React.useEffect(() => {
    dispatch(getMarketList());
    dispatch(getSqftList());
  }, []);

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
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      searchParams: adminSearchParamData,
      filterParams: activeFilterState,
    };
    AdminService.getAdminList(filterModel).then(
      (response) => {
        setPageData({
          isLoading: false,
          rowData: formatRowData(response.adminList),
          totalPages:
            response.paginationDetails.totalPages &&
            response.paginationDetails.totalPages,
          totalRows:
            response.paginationDetails.totalCount &&
            response.paginationDetails.totalCount,
        });
        // toast.success(toTitleCase("Admin List Fetched Successfully!"));
        return Promise.resolve();
      },
      () => { }
    );
  }, [
    currentPage,
    dispatch,
    adminSearchParamData,
    activeFilterState,
    location,
    adminList,
  ]);

  return (
    <Container fluid className="rl-admin-section rl-admin-home-section">
      {/* avatar */}
      <Row className="mb-3 mt-3">
        <Col md="auto">
          <Image
            fluid
            src={
              currentAdmin && currentAdmin.profile_image
                ? currentAdmin.profile_image
                : "https://rocket-staging.s3.us-west-1.amazonaws.com/20138f450cc809a82889b0c04cead9f9.png"
            }
            roundedCircle
          />
        </Col>
        <Col className="my-auto">
          <h1 className="home-subtitle text-start ps-3">
            Welcome {currentAdmin && currentAdmin.name}! {currentUserRole && removeUnderscore(currentUserRole + "")}
          </h1>
        </Col>
      </Row>

      {(currentUserRole && currentUserRole === "owner") ||
        currentUserRole === "super_admin" ? (
        <>
          <div className="rl-admins-list rl-common-content">
            <Row className="flex_center mb-4">
              <Col>
                <Title>List of Current Admins</Title>
              </Col>
              <Col md={3} lg={3} className="rl-table-search">
                <SearchComponent
                  placeholder="Search User"
                  label="users_search"
                  end_icon={<Search />}
                  onSearchComponent={adminSearch}
                />
              </Col>
              <Col md="auto">
                <CustomButton
                  type="button"
                  className="mx-2 rl-btn-primary"
                  // icon={<Plus className="mx-0" />}
                  onClick={() =>
                    navigate(`/admin/admin-dashboard/manage-admin/0`)
                  }
                >
                  Create New Admin
                </CustomButton>
              </Col>
            </Row>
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
                />
              </Col>
            </Row>
          </div>
        </>
      ) : null}
    </Container>
  );
};

export default AdminDashboard;
