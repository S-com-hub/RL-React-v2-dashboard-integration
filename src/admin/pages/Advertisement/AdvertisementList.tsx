import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import AdvertisementService from "../../../api/advertisemnet.service";
import { deleteAdvertisement } from "../../../redux/advertisemnet/advertisement.actions";
import { toggleRequestStatus } from "../../../redux/status/status.actions";
// utils
import { shortDate } from "../../../utils/DateFormat";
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
import { AdvertisementModel } from "../../../shared/model/Advertisement";
import { selectCurrentUserRole } from "../../../redux/auth/auth.selectors";
import { toast } from "react-toastify";

interface AdvertisementListProps { }

const AdvertisementList: React.FunctionComponent<
  AdvertisementListProps
> = ({ }) => {
  // state
  const advertisements: AdvertisementModel[] = useSelector(
    (state: RootState) => state.advertisement.advertisementList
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
  const [advertisementSearchParamData, setAdvertisementSearchParamData] =
    React.useState("");
  const [advertisementId, setAdvertisementId] = React.useState<number>(null);


  // advertisement Delete Confirmation
  const [showAdvertisementDeleteModal, setShowAdvertisementDeleteModal] =
    React.useState(false);
  const toggleModalAdvertisementDelete = React.useCallback(() => {
    setShowAdvertisementDeleteModal((v) => !v);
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
      {
        Header: " Badge",
        accessor: "badge",
        flex: 1,
      },

      {
        Header: "Start Date",
        accessor: "start_date",
        flex: 1,
      },

      {
        Header: "End Date",
        accessor: "end_date",
        flex: 1,
      },
      {
        Header: "Discounted Price",
        accessor: "discounted_price",
        flex: 1,
        Cell: PriceCell,
        headerStyle: { textAlign: "right" },
      },
      {
        Header: "Price",
        accessor: "price",
        flex: 1,
        Cell: PriceCell,
        style: {
          textAlign: "right",
        },
      },
      {
        Header: "Status",
        Cell: StatusCell,
        accessor: "status",
        flex: 1,
      },

      {
        Header: adminRole !== "admin" ? ("Edit / Delete") : "",
        disableSortBy: true,
        accessor: "actions",
        Cell: (props) => {
          const rowIdx = props.row.values;
          return (
            <>{
              adminRole !== "admin" ? (<div className="rl-table-icon">
                <span className="text-muted">
                  <ButtonGroup>
                    <CustomButton
                      icon={<PencilFill className="mx-2" />}
                      onClick={() => handleAdvertisementEdit(rowIdx.id)}
                    ></CustomButton>
                    <CustomButton
                      className="rl-delete-icon"
                      icon={<X className="mx-2" />}
                      // icon={<TrashFill className="mx-2" />}
                      onClick={() =>
                        handleAdvertisementDelete(
                          rowIdx.id,
                          rowIdx.title,
                          rowIdx.status
                        )
                      }
                    ></CustomButton>
                  </ButtonGroup>
                </span>
              </div>) : null
            }

            </>
          );
        },
        flex: 1,
      },
    ],
    []
  );


  const formatRowData = (rawData) => {
    if (rawData) {
      const data = rawData.map((advertisementData, index) => {
        let status: string = "";
        if (!!advertisementData.status) {
          status = "Active";
        } else {
          status = "Inactive";
        }
        return {
          id: advertisementData.id,
          title: advertisementData.title,
          badge: advertisementData.badge,
          start_date: shortDate(advertisementData.start_date),
          end_date: shortDate(advertisementData.end_date),
          discounted_price: advertisementData.discounted_price,
          price: advertisementData.price,
          status: status,
        };
      });

      return data;
    }
  };

  const handleAdvertisementEdit = (advertisementId: number) => {
    navigate(`/admin/advertisements/manage-advertisement/${advertisementId}`);
  };

  const handleAdvertisementDelete = (
    advertisementId: number,
    advertisementTitle: string,
    advertisementStatus: string
  ) => {
    setAdvertisementId(advertisementId);
 
    if (advertisementStatus === "Active") {
      toast.warning(
        ` You are about to delete the only active advertisement ${advertisementTitle}  ...!`, { autoClose: false }
      );
    }
    toggleModalAdvertisementDelete();
  };

  const deleteAdvertisementHandler = () => {
    dispatch(toggleRequestStatus());
    dispatch(deleteAdvertisement(advertisementId));
    setTimeout(() => toggleModalAdvertisementDelete(), 500);
  };

  const advertisementSearch = (e: any) => {
    setAdvertisementSearchParamData(e.target.value);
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
      searchParams: advertisementSearchParamData,
    };
    AdvertisementService.getAdvertisementList(filterModel).then(
      (response) => {
        setPageData({
          isLoading: false,
          rowData: formatRowData(response.advertisementsList),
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
    advertisements,
    advertisementSearchParamData,
  ]);

  return (
    <>

      <Container fluid className="rl-advertisement-section">
        <Title
          className="admin-subtitle rl-admin-heading"
          icon={<MegaphoneFill />}
        >
          <span className="rl-admim-title rl-page-title">Advertisement</span>
        </Title>
        <div className="rl-admins-list rl-common-content">
          <Row className="rl-table-header mb-4">
            <Col md="auto" className="flex_center">
              <h1>List of Advertisement(s)</h1>
            </Col>
            <Col md={3} lg={3} className="rl-table-search">
              <SearchComponent
                placeholder="Search Advertisement"
                label="users_search"
                end_icon={<Search />}
                onSearchComponent={advertisementSearch}
              />
            </Col>
            {
              adminRole !== "admin" && <Col md="auto">
                <CustomButton
                  className="rl-btn-primary"
                  // icon={<Plus className="mx-0" />}
                  onClick={() =>
                    navigate(`/admin/advertisements/manage-advertisement/0`)
                  }
                >
                  Create Advertisement
                </CustomButton>
              </Col>
            }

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
          show={showAdvertisementDeleteModal}
          close={toggleModalAdvertisementDelete}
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
                <span>
                  Are you sure you want to delete this advertisement ?
                </span>
              </Row>
              <Row className="mb-4 mt-4 rl-modal-btn">
                <ButtonGroup className="my-1">
                  <CustomButton
                    onClick={deleteAdvertisementHandler}
                    className="btn btn-primary mx-2"
                  >
                    Delete
                  </CustomButton>
                  <CustomButton
                    className="rl-btn-secondary btn btn-cancel mx-2"
                    onClick={toggleModalAdvertisementDelete}
                  >
                    Cancel
                  </CustomButton>
                </ButtonGroup>
              </Row>
            </form>
          </Modal.Body>
        </CustomModal>
      </Container>

    </>
  );
};

export default AdvertisementList;
