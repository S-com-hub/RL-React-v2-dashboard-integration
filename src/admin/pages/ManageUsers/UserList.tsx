import * as React from "react";
import { ButtonGroup, Col, Container, Form, Modal, Row } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import CustomButton from "../../../shared/components/Button/CustomButton";
import Title from "../../../shared/components/Title/Title";
import {
  PersonBoundingBox,
  Search,
  PencilFill,
  X,
} from "react-bootstrap-icons";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import { useDispatch, useSelector } from "react-redux";
import {
  clearAdminCreateUserAddress,
  deleteBrokerage,
  deleteCustomerByAdmin,
  deleteTitleCompany,
} from "../../../redux/user/user.actions";
import { UserProfileModel } from "../../../shared/model/UserProfile";
import { Dispatch } from "react";
import { TitleCompanyModel } from "../../models/TitleCompany";
import { PaginationModel } from "../../../shared/model/Pagination";
import { RootState } from "../../../redux/store";
import CustomTable from "../../../shared/components/Table/CustomTable";
import AvatarCell from "../../../shared/components/Table/Cell/AvatarCell";
import SearchComponent from "../../../shared/components/Search/Search";
import { selectBroker } from "../../../redux/user/user.selectors";
import { FilterModel } from "../../../shared/model/FilterModel";
import UserService from "../../../api/user.service";
import brokerageService from "../../../api/brokerage.service";
import { selectCurrentUserRole } from "../../../redux/auth/auth.selectors";
import {invImageURL, phoneNumberRawFormat} from "../../../utils/TextFormat";
import { formatPhoneNumber } from "../../../utils/Validations";
import StatusCell from "../../../shared/components/Table/Cell/StatusCell";

interface ManageUsersProps {
  userData: UserProfileModel[];
  brokerageData: UserProfileModel[];
  titleCompanyData: TitleCompanyModel[];
}
const ManageUsers: React.FunctionComponent<ManageUsersProps> = ({
  userData,
  brokerageData,
  titleCompanyData,
}) => {
  //state
  const dispatch: Dispatch<any> = useDispatch();
  const agentPagination: PaginationModel = useSelector(
    (state: RootState) => state.user.userPagination
  );
  const brokeragePagination: PaginationModel = useSelector(
    (state: RootState) => state.user.brokeragePagination
  );
  const titleCompanyPagination: PaginationModel = useSelector(
    (state: RootState) => state.user.titleCompanyPagination
  );
  const currentUserRole = useSelector(selectCurrentUserRole);
  const brokerageName = useSelector(selectBroker);
  //navigate
  const navigate = useNavigate();

  //useStates
  const [formType, setFormType] = React.useState("");
  const [indexStateChange, setIndexStateChange] = React.useState<number>(1);
  const [showAddUserModal, setShowAddUserModal] = React.useState(false);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(6);
  const [agentSearchParamData, setAgentSearchParamData] = React.useState("");
  const [brokerageSearchParamData, setBrokerageSearchParamData] =
    React.useState("");
  const [showUserDeleteModal, setShowUserDeleteModal] = React.useState(false);
  const [deleteUserId, setDeleteUserId] = React.useState(0);
  const [titleCompanySearchParamData, setTitleCompanySearchParamData] =
    React.useState("");
  const agentSearch = (e) => {
    setAgentSearchParamData(e.target.value);
  };
  const brokerageSearch = (e) => {
    setBrokerageSearchParamData(e.target.value);
  };
  const titleCompanySearch = (e) => {
    setTitleCompanySearchParamData(e.target.value);
  };
  const toggleModalDeleteUser = React.useCallback((id, type) => {
    setShowUserDeleteModal((v) => !v);
    setDeleteUserId(id);
    setFormType(type);
  }, []);
  const handleDeleteUser = async () => {
    setIndexStateChange(deleteUserId);
    if (formType === "agent") {
      await dispatch(deleteCustomerByAdmin(deleteUserId + ""));
      setIndexStateChange(deleteUserId)
    } else if (formType === "broker") {
      await dispatch(deleteBrokerage(deleteUserId + ""));
      let paginationDetails: PaginationModel;;
      if (brokerageSearchParamData) {
        paginationDetails = {
          page: 1,
          limit: rowsPerPage,
        }
      } else {
        paginationDetails = {
          page: currentPageBrokerage,
          limit: rowsPerPage,
        }
      }

      await loadBrokerageData(paginationDetails);
      setIndexStateChange(deleteUserId)
    } else if (formType === "title-company") {
      await dispatch(deleteTitleCompany(deleteUserId + ""));
      setIndexStateChange(deleteUserId)
    } else {
      setFormType("");
    }
    toggleModalDeleteUser(deleteUserId, formType);
  };
  const [currentPageAgent, setCurrentPageAgent] = React.useState<number>(1);
  const [currentPageBrokerage, setCurrentPageBrokerage] =
    React.useState<number>(1);
  const [currentPageTitleCompany, setCurrentPageTitleCompany] =
    React.useState<number>(1);

  const [pageDataAgent, setPageDataAgent] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });
  const [pageDataTitleCompany, setPageDataTitleCompany] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });
  const [pageDataBrokerage, setPageDataBrokerage] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });

  const [agentColumns] = React.useState([
    {
      Header: "id",
      accessor: "id",
      show: false,
    },
    {
      Header: "Photo",
      accessor: "profilePhoto",
      Cell: AvatarCell,
    },
    {
      Header: "Name",
      accessor: "name",
    },
    { Header: "Company", accessor: 'company'},
    {
      Header: "Email",
      accessor: "email",
    },
    {
      Header: "Phone",
      accessor: "phone",
    },

    {
      Header: "Brokerage",
      accessor: "brokerage",
    },
    {
      Header: "Status",
      Cell: StatusCell,
      accessor: "status",
      flex: 1,
    },
    {
      Header: "Edit/Delete",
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
                  onClick={() =>
                    navigate(`/admin/manage-users/manage-user/${rowIdx}`)
                  }
                ></CustomButton>
                {
                  currentUserRole !== "admin" && <CustomButton
                    icon={<X />}
                    className="pr-3 rl-delete-icon"
                    onClick={() => toggleModalDeleteUser(rowIdx, "agent")}
                  ></CustomButton>
                }

              </ButtonGroup>
            </span>
          </div>
        );
      },
    },
  ]);
  const [brokerageColumns] = React.useState([
    {
      Header: "id",
      accessor: "id",
      show: false,
    },
    {
      Header: "Logo",
      accessor: "profilePhoto",
      Cell: AvatarCell,
    },
    {
      Header: "Brokerage",
      accessor: "brokerage",
    },
    {
      Header: "Edit/Delete",
      accessor: "actions",
      disableSortBy: true,
      Cell: (props) => {
        const rowIdx = props.row.values.id;

        return (
          <div className="rl-table-icon">
            <CustomButton
              icon={<PencilFill />}
              onClick={() =>
                navigate(`/admin/manage-users/manage-brokerage/${rowIdx}`)
              }
            >
              {" "}
            </CustomButton>
            {
              currentUserRole !== "admin" && <CustomButton
                icon={<X />}
                className="pr-3 rl-delete-icon"
                onClick={() => toggleModalDeleteUser(rowIdx, "broker")}
              ></CustomButton>
            }

          </div>
        );
      },
    },
  ]);
  const [titleCompanyColumns] = React.useState([
    {
      Header: "id",
      accessor: "id",
      show: false,
    },
    {
      Header: "Logo",
      accessor: "profilePhoto",
      Cell: AvatarCell,
    },
    {
      Header: "Title Company",
      accessor: "titleCompany",
    },
    {
      Header: "Edit/Delete",
      accessor: "actions",
      disableSortBy: true,
      Cell: (props) => {
        const rowIdx = props.row.values.id;
        return (
          <div className="rl-table-icon">
            <CustomButton
              icon={<PencilFill />}
              onClick={() =>
                navigate(`/admin/manage-users/manage-title-company/${rowIdx}`)
              }
            ></CustomButton>
            {currentUserRole !== "admin" && <CustomButton
              icon={<X />}
              className="pr-3 rl-delete-icon"
              onClick={() => toggleModalDeleteUser(rowIdx, "title-company")}
            ></CustomButton>}

          </div>
        );
      },
    },
  ]);

  const formatAgentRowData = (rawData) => {
    if (rawData) {
      const data = rawData.map((agentData, index) => {
        const brokerageNames = [];
        agentData.brokerages.map((brokerage, index) => {
          brokerageNames.push(brokerage.name)
        });
        let status: string = "";
        if (!agentData.is_deleted) {
          status = "Active";
        } else {
          status = "Inactive";
        }
        if (agentData) {
          return {
            id: agentData.id,
            profilePhoto: agentData.photo_filename ? invImageURL(agentData.photo_filename) : '',
            // agents: agentData.name,
            name: agentData.first_name + " " + agentData.last_name,
            brokerage: brokerageNames.join(),
            phone: formatPhoneNumber(agentData.phone),
            email: agentData.username,
            status: status,
            company: agentData.company_id == 2 ? 'RL' : 'LA',
          };
        }
      });
      return data;
    }
  };

  const formatBrokerageRowData = (rawData) => {
    if (rawData) {
      const data = rawData.map((brokerageData, index) => {
        return {
          id: brokerageData.id,
          profilePhoto: brokerageData.icon ? invImageURL(brokerageData.icon) : null,
          brokerage: brokerageData.name,
          website: brokerageData.brokerage_id,
        };
      });

      return data;
    }
  };
  const formatTitleCompanyRowData = (rawData) => {
    if (rawData) {
      const data = rawData.map((titleCompanyData, index) => {
        return {
          id: titleCompanyData.id,
          profilePhoto: titleCompanyData.icon ? invImageURL(titleCompanyData.icon) : null,
          titleCompany: titleCompanyData.name,
          website: titleCompanyData.brokerage_id,
        };
      });

      return data;
    }
  };
  React.useEffect(() => {
    setPageDataAgent((prevState) => ({
      ...prevState,
      rowData: [],
      isLoading: true,
    }));
    let paginationDetails: PaginationModel;;
    if (agentSearchParamData) {
      paginationDetails = {
        page: 1,
        limit: rowsPerPage,
      }
    } else {
      paginationDetails = {
        page: currentPageAgent,
        limit: rowsPerPage,
      }
    }
    // const paginationDetails: PaginationModel = {
    //   page: currentPageAgent,
    //   limit: rowsPerPage,
    // };
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      searchParams: agentSearchParamData,
    };
    UserService.getUserList(filterModel).then(
      (response) => {
        setPageDataAgent({
          isLoading: false,
          rowData: formatAgentRowData(response.userList),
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
      (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
      }
    );
  }, [currentPageAgent, dispatch, agentSearchParamData, indexStateChange]);

  React.useEffect(() => {
    setPageDataBrokerage((prevState) => ({
      ...prevState,
      rowData: [],
      isLoading: true,
    }));

    let paginationDetails: PaginationModel;;
    if (brokerageSearchParamData) {
      paginationDetails = {
        page: 1,
        limit: rowsPerPage,
      }
    } else {
      paginationDetails = {
        page: currentPageBrokerage,
        limit: rowsPerPage,
      }
    }

    loadBrokerageData(paginationDetails);
    // const paginationDetails: PaginationModel = {
    //   page: currentPageBrokerage,
    //   limit: rowsPerPage,
    // };
    ;
  }, [
    currentPageBrokerage,
    dispatch,
    brokerageSearchParamData,
    indexStateChange,
  ]);

  const loadBrokerageData = (paginationDetails: any) => {
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      searchParams: brokerageSearchParamData,
    };
    brokerageService.getBrokerageList(filterModel).then(
      (response) => {
        setPageDataBrokerage({
          isLoading: false,
          rowData: formatBrokerageRowData(response.brokerageList),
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
      (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
      }
    )
  }

  React.useEffect(() => {
    setPageDataTitleCompany((prevState) => ({
      ...prevState,
      rowData: [],
      isLoading: true,
    }));
    let paginationDetails: PaginationModel;;
    if (titleCompanySearchParamData) {
      paginationDetails = {
        page: 1,
        limit: rowsPerPage,
      }
    } else {
      paginationDetails = {
        page: currentPageTitleCompany,
        limit: rowsPerPage,
      }
    }
    // const paginationDetails: PaginationModel = {
    //   page: currentPageTitleCompany,
    //   limit: rowsPerPage,
    // };
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      searchParams: titleCompanySearchParamData,
    };
    UserService.getTitleCompaniesList(filterModel).then(
      (response) => {
        setPageDataTitleCompany({
          isLoading: false,
          rowData: formatTitleCompanyRowData(response.titleCompanyList),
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
      (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
      }
    );

  }, [currentPageTitleCompany, dispatch, titleCompanySearchParamData, indexStateChange]);
  React.useEffect(() => {
    () => clearAdminCreateUserAddress()
  }, []);
  React.useEffect(() => {
    if (agentSearchParamData) {
      setCurrentPageAgent(1)
    }
  }, [agentSearchParamData]);
  React.useEffect(() => {
    if (brokerageSearchParamData) {
      setCurrentPageBrokerage(1)
    }
  }, [brokerageSearchParamData]);
  React.useEffect(() => {
    if (titleCompanySearchParamData) {
      setCurrentPageTitleCompany(1)
    }
  }, [titleCompanySearchParamData]);
  //functions
  const toggleAddUserModal = React.useCallback(() => {
    setShowAddUserModal((v) => !v);
    // dispatch(clearAdminCreateUserAddress())
  }, []);
  const handleAddAgentButton = () => {
    setFormType("agent");
    navigate(`/admin/manage-users/create-user/agent/0/`);
  };
  const handleAddBrokerageButton = () => {
    setFormType("brokerage");
    navigate(`/admin/manage-users/create-user/brokerage/0/`);
    // toggleAddUserModal();
  };
  const handleAddTitleCompanyButton = () => {
    setFormType("title Company");
    navigate(`/admin/manage-users/create-user/title-company/0/`);
    // toggleAddUserModal();
  };
  return (
    <Container fluid>
      <Title
        className="admin-subtitle rl-admin-heading"
        icon={<PersonBoundingBox />}
      >
        <span className="rl-page-title">Customers</span>
      </Title>
      <div className="rl-admins-list rl-common-content mb-6">
        <Row className="rl-table-header mb-4">
          <Col md="auto" className="flex_center">
            <h1>List of Agents</h1>
            {/* <Title className="rl-admim-title mb-0">List of Agents</Title> */}
          </Col>
          <Col md={3} lg={3} className="rl-table-search">
            <SearchComponent
              placeholder="Search Agent"
              label="users_search"
              end_icon={<Search />}
              onSearchComponent={agentSearch}
            />
          </Col>
          <Col md="auto">
            <CustomButton
              onClick={handleAddAgentButton}
              type="button"
              className="mx-2 rl-btn-primary"
            // icon={<Plus className="mx-0" />}
            >
              Create Agent
            </CustomButton>
          </Col>
        </Row>

        <Row className="rl-admin-table rl-custom-pagination">
          <Col className="mt-4">
            <CustomTable
              columns={agentColumns}
              data={pageDataAgent.rowData}
              isLoading={pageDataAgent.isLoading}
              manualPagination={false}
              getSelectedPage={setCurrentPageAgent}
              totalRows={pageDataAgent.totalRows}
              rowsPerPage={rowsPerPage}
              currentPage={currentPageAgent}
            />
          </Col>
        </Row>
      </div>
      {/* =============== Brokerage List =============== */}
      <div className="rl-admins-list rl-common-content mb-6">
        <Row className="rl-table-header mb-4">
          <Col md="auto" className="flex_center">
            <Title>List of Brokerages</Title>
          </Col>
          <Col lg={3} md={3} className="rl-table-search">
            <SearchComponent
              placeholder="Search Brokerage"
              label="users_search"
              end_icon={<Search />}
              onSearchComponent={brokerageSearch}
            />
          </Col>
          <Col md="auto">
            <CustomButton
              onClick={handleAddBrokerageButton}
              type="button"
              className="mx-2 rl-btn-primary"
            // icon={<Plus className="mx-0" />}
            >
              Create Brokerage
            </CustomButton>
          </Col>
        </Row>
        <Row className="rl-admin-table rl-custom-pagination">
          <Col className="mt-4">
            <CustomTable
              columns={brokerageColumns}
              data={pageDataBrokerage.rowData}
              isLoading={pageDataBrokerage.isLoading}
              manualPagination={false}
              getSelectedPage={setCurrentPageBrokerage}
              totalRows={pageDataBrokerage.totalRows}
              rowsPerPage={rowsPerPage}
              currentPage={currentPageBrokerage}
            />
          </Col>
        </Row>
      </div>
      {/* =============== Title Company List =============== */}
      <div className="rl-admins-list rl-common-content">
        <Row className="rl-table-header mb-4">
          <Col md="auto" className="flex_center">
            <h1>List of Title Companies</h1>
            {/* <Title className="rl-admim-title mb-0">List of Title Companies</Title> */}
          </Col>
          <Col lg={3} md={3} className="rl-table-search">
            <SearchComponent
              placeholder="Search Title Company"
              label="users_search"
              end_icon={<Search />}
              onSearchComponent={titleCompanySearch}
            />
          </Col>
          <Col md="auto">
            <CustomButton
              onClick={handleAddTitleCompanyButton}
              type="button"
              className="mx-2 rl-btn-primary"
            // icon={<Plus className="mx-0" />}
            >
              Create Title Company
            </CustomButton>
          </Col>
        </Row>
        <Row className="rl-admin-table rl-custom-pagination">
          <Col className="mt-4">
            <CustomTable
              columns={titleCompanyColumns}
              data={pageDataTitleCompany.rowData}
              isLoading={pageDataTitleCompany.isLoading}
              manualPagination={false}
              getSelectedPage={setCurrentPageTitleCompany}
              totalRows={pageDataTitleCompany.totalRows}
              rowsPerPage={rowsPerPage}
              currentPage={currentPageTitleCompany}
            />
          </Col>
        </Row>
      </div>
      <CustomModal
        showConfirmCallToAction={true}
        show={showUserDeleteModal}
        close={toggleModalDeleteUser}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle={formType === "agent" ? "CONFIRM INACTIVE?" : "CONFIRM DELETE?"}
        size="sm"
      >
        <Modal.Body className="reset-password rl-modal rl-template-modal">
          {/* <Title className="modal-title mt-1">ADD MARKET</Title> */}
          <Form className="form" autoComplete="off">
            <Row>
              <span>
                {formType === "agent" ? "  Are you sure you want to make this Agent Inactive" : formType === "broker" ? "Are you sure you want to delete thisBrokerage" : "Are you sure you want to delete thisTitle Company"}?
                <Row>
                </Row>
              </span>
            </Row>
            <Row className="mb-4 mt-4 rl-modal-btn">
              <ButtonGroup className="my-1">
                <CustomButton
                  className="btn btn-primary rl-btn-primary mx-2"
                  onClick={handleDeleteUser}
                >
                  Confirm
                </CustomButton>
                <CustomButton
                  className="btn btn-secondary rl-btn-secondary"
                  onClick={toggleModalDeleteUser}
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

export default ManageUsers;

