import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import AnnouncementService from "../../../api/annoucement.service";
import {
  deleteAnnouncement,
  getAnnouncementList,
} from "../../../redux/announcement/announcement.actions";
// utils
import { shortDate, TimestampToDate } from "../../../utils/DateFormat";
// models
import { PaginationModel } from "../../../shared/model/Pagination";
import { FilterModel } from "../../../shared/model/FilterModel";
// ui
import SearchComponent from "../../../shared/components/Search/Search";
import CustomTable from "../../../shared/components/Table/CustomTable";
import StatusCell from "../../../shared/components/Table/Cell/StatusCell";
import PriceCell from "../../../shared/components/Table/Cell/PriceCell";
import Title from "../../../shared/components/Title/Title";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import { ButtonGroup, Col, Container, Modal, Row } from "react-bootstrap";
import { MegaphoneFill, PencilFill, Search, X } from "react-bootstrap-icons";
import { AnnouncementModel } from "../../../shared/model/Announcement";
import { selectCurrentUserRole } from "../../../redux/auth/auth.selectors";

interface AnnouncementListProps { }

const AnnouncementList: React.FunctionComponent<
  AnnouncementListProps
> = ({ }) => {
  // state
  const announcements: AnnouncementModel[] = useSelector(
    (state: RootState) => state.announcement.announcementList
  );
  const adminRole = useSelector(selectCurrentUserRole);
  const dispatch: Dispatch<any> = useDispatch();

  // navigate
  let navigate = useNavigate();

  //  useState

  // table states
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(100);
  const [pageData, setPageData] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });
  const [announcementSearchParamData, setAnnouncementSearchParamData] =
    React.useState("");
  const [announcementId, setAnnouncementId] = React.useState<number>(null);

  // announcement Delete Confirmation
  const [showAnnouncementDeleteModal, setShowAnnouncementDeleteModal] =
    React.useState(false);
  const toggleModalAnnouncementDelete = React.useCallback(() => {
    setShowAnnouncementDeleteModal((v) => !v);
  }, []);

  const columns = React.useMemo(
    () => [
      {
        Header: " id",
        accessor: "id",
        show: false,
      },
      {
        Header: " Title",
        accessor: "title",
        flex: 1,
      },

      // {
      //   Header: "Start Date",
      //   accessor: "activates_ts",
      //   flex: 1,
      // },

      // {
      //   Header: "End Date",
      //   accessor: "expires_ts",
      //   flex: 1,
      // },

      {
        Header: "Status",
        Cell: StatusCell,
        accessor: "status",
        flex: 1,
      },

      {
        Header: adminRole !== "admin" ? "Edit / Delete" : "",
        disableSortBy: true,
        accessor: "actions",
        Cell: (props) => {
          const rowIdx = props.row.values;
          return adminRole !== "admin" ? (
            <div className="rl-table-icon">
              <span className="text-muted">
                <ButtonGroup>
                  <CustomButton
                    icon={<PencilFill className="mx-2" />}
                    onClick={() => handleAnnouncementEdit(rowIdx.id)}
                  ></CustomButton>
                  <CustomButton
                    className="rl-delete-icon"
                    icon={<X className="mx-2" />}
                    // icon={<TrashFill className="mx-2" />}
                    onClick={() => handleAnnouncementDelete(rowIdx.id)}
                  ></CustomButton>
                </ButtonGroup>
              </span>
            </div>
          ) : null;
        },
        flex: 4,
      },
    ],
    []
  );

  React.useEffect(() => {
    // dispatch(getAnnouncementList({}));
  }, [announcements]);

  const formatRowData = (rawData) => {
    if (rawData) {
      const data = rawData.map((announcementData, index) => {
        let status: string = "";
        if (!!announcementData.is_inactive) {
          status = "Inactive";
        } else {
          status = "Active";
        }
        return {
          id: announcementData.id,
          title: announcementData.title,
          type: announcementData.type,
          // activates_ts: shortDate(announcementData.activates_ts),
          // expires_ts: shortDate(announcementData && announcementData.expires_ts),
          status: status,
        };
      });

      return data;
    }
  };

  const handleAnnouncementEdit = (announcementId: number) => {
    navigate(`/admin/announcements/manage-announcement/${announcementId}`);
  };

  const handleAnnouncementDelete = (announcementId: number) => {
    setAnnouncementId(announcementId);
    toggleModalAnnouncementDelete();
  };

  const deleteAnnouncementHandler = () => {
    dispatch(deleteAnnouncement(announcementId));
    setTimeout(() => toggleModalAnnouncementDelete(), 500);
  };

  const announcementSearch = (e: any) => {
    setAnnouncementSearchParamData(e.target.value);
    setCurrentPage(1);
  };

  // useEffects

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
      searchParams: announcementSearchParamData,
    };
    AnnouncementService.getAnnouncementList(filterModel).then(
      (response) => {
        setPageData({
          isLoading: false,
          rowData: formatRowData(response.announcementsList),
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
    announcements,
    announcementSearchParamData,
    showAnnouncementDeleteModal,
  ]);

  return (
    <Container fluid className="rl-announcement-section">
      <Title
        className="admin-subtitle rl-admin-heading"
        icon={<MegaphoneFill />}
      >
        <span className="rl-admim-title rl-page-title">Announcement</span>
      </Title>
      <div className="rl-admins-list rl-common-content">
        <Row className="rl-table-header mb-4">
          <Col md="auto" className="flex_center">
            <h1>List of Announcement(s)</h1>
          </Col>
          <Col md={3} lg={3} className="rl-table-search">
            <SearchComponent
              placeholder="Search Announcement"
              label="users_search"
              end_icon={<Search />}
              onSearchComponent={announcementSearch}
            />
          </Col>
          {adminRole !== "admin" && (
            <Col md="auto">
              <CustomButton
                className="rl-btn-primary"
                // icon={<Plus className="mx-0" />}
                onClick={() =>
                  navigate(`/admin/announcements/manage-announcement/0`)
                }
              >
                Create Announcement
              </CustomButton>
            </Col>
          )}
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

      {/* delete confirmation */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showAnnouncementDeleteModal}
        close={toggleModalAnnouncementDelete}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle="Confirm Delete"
        size="sm"
      >
        <Modal.Body className="reset-password rl-modal rl-template-modal">
          {/* <Title className="modal-title mt-1">ADD MARKET</Title> */}
          <form>
            <Row>
              <span>Are you sure you want to delete this announcement ?</span>
            </Row>
            <Row className="mb-4 mt-4 rl-modal-btn">
              <ButtonGroup className="my-1">
                <CustomButton
                  onClick={deleteAnnouncementHandler}
                  className="btn btn-primary mx-2"
                >
                  Delete
                </CustomButton>
                <CustomButton
                  className="rl-btn-secondary btn btn-cancel mx-2"
                  onClick={toggleModalAnnouncementDelete}
                >
                  Cancel
                </CustomButton>
              </ButtonGroup>
            </Row>
          </form>
        </Modal.Body>
      </CustomModal>
    </Container>
  );
};

export default AnnouncementList;
