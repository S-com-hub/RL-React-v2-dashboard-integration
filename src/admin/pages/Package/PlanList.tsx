import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";
// redux
import { useDispatch, useSelector } from "react-redux";
import { selectCurrentUserRole } from "../../../redux/auth/auth.selectors";
import { getPackageById, getPlans } from "../../../redux/plan/plan.actions";
import ProductService from "../../../api/product.service";
// models
// ui
import SearchComponent from "../../../shared/components/Search/Search";
import CustomTable from "../../../shared/components/Table/CustomTable";
import PositionCell from "../../../shared/components/Table/Cell/PositionCell";
import CustomButton from "../../../shared/components/Button/CustomButton";
import Title from "../../../shared/components/Title/Title";
import { ButtonGroup, Col, Container, Modal, Row } from "react-bootstrap";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import { BoxSeam, PencilFill, Search, X } from "react-bootstrap-icons";
import PlanServiceVariantList from "./PlanServiceVariantList";

interface PlanListProps {}

const PlanList: React.FunctionComponent<PlanListProps> = () => {
  // state
  const dispatch: Dispatch<any> = useDispatch();
  const adminRole = useSelector(selectCurrentUserRole);
  // navigate
  let navigate = useNavigate();

  //  useState
  const [rowData, setRowData] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  // search
  const [planSearchParamData, setPlanSearchParamData] = React.useState("");

  // package Delete Confirmation
  const [showPackageDeleteModal, setShowPlanDeleteModal] =
    React.useState(false);
  const toggleModalPlanDelete = React.useCallback(() => {
    setShowPlanDeleteModal((v) => !v);
  }, []);

  //   see list
  const [showPlanServiceModal, setShowPlanServiceModal] = React.useState(false);
  const toggleModalPlanService = React.useCallback(() => {
    setShowPlanServiceModal((v) => !v);
  }, []);

  const columns = React.useMemo(
    () => [
      {
        Header: " id",
        accessor: "id",
        show: false,
      },
      {
        Header: " Name",
        accessor: "name",
        flex: 1,
      },
      {
        Header: " Position",
        accessor: "position",
        flex: 1,
        Cell: PositionCell,
      },
      {
        Header: " Category",
        accessor: "category",
        flex: 1,
      },
      {
        Header: "Products List",
        accessor: "productList",
        Cell: (props) => {
          const rowIdx = props.row.values;
          return (
            <div className="rl-table-icon">
              <span className="text-muted">
                <ButtonGroup>
                  <CustomButton onClick={() => handleServiceList(rowIdx.id)}>
                    {" "}
                    See List
                  </CustomButton>
                </ButtonGroup>
              </span>
            </div>
          );
        },
        flex: 1,
      },

      {
        Header: "Edit / Delete",
        disableSortBy: true,
        show: adminRole == "owner",
        accessor: "actions",
        Cell: (props) => {
          const rowIdx = props.row.values;
          // console.log(props.row)
          return (
            <div className="rl-table-icon">
              <span className="text-muted">
                <ButtonGroup>
                  <CustomButton
                    icon={<PencilFill className="mx-2" />}
                    onClick={() => handlePlanEdit(rowIdx.id)}
                  ></CustomButton>
                  <CustomButton
                    className="rl-delete-icon"
                    icon={<X className="mx-2" />}
                    // icon={<TrashFill className="mx-2" />}
                    onClick={() => handlePlanDelete(rowIdx.id)}
                  ></CustomButton>
                </ButtonGroup>
              </span>
            </div>
          );
        },
        flex: 1,
      },
    ],
    []
  );

  const formatRowData = (rawData) => {
    if (rawData) {
      const data = rawData.map((planData) => {
        return {
          id: planData.id,
          name: planData.name,
          category: planData.package_type,
          position: planData.web_position,
        };
      });

      return data;
    }
  };

  React.useEffect(() => {
    setIsLoading(true);
    setRowData([]);

    ProductService.getPackageList({
      ...(planSearchParamData ? { search: planSearchParamData } : {}),
    }).then(
      (response) => {
        setIsLoading(false);
        setRowData(formatRowData(response));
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
  }, [dispatch, planSearchParamData]);

  React.useEffect(() => {
    dispatch(getPlans({}));
  }, []);

  const planSearch = (e: any) => {
    //  no search params for package delete
    setPlanSearchParamData(e.target.value);
  };

  const handlePlanDelete = (planId: number) => {
    dispatch(getPackageById(planId));
    toggleModalPlanDelete();
  };

  const deletePlanHandler = () => {
    // delete
    toggleModalPlanDelete();
  };

  const handlePlanEdit = async (planId: number) => {
    dispatch(getPackageById(planId));
    navigate(`/admin/manage-packages/manage-package/${planId}`);
  };

  const handleServiceList = async (planId: number) => {
    await dispatch(getPackageById(planId));

    navigate({
      pathname: "/admin/manage-packages",
      search: `?plan_id=${planId}`,
    });

    toggleModalPlanService();
  };

  return (
    <Container fluid className="rl-advertisement-section">
      <Title className="admin-subtitle rl-admin-heading" icon={<BoxSeam />}>
        <span className="rl-admim-title rl-page-title">Package</span>
      </Title>

      <div className="rl-admins-list rl-common-content">
        <Row className="rl-table-header mb-4">
          <Col md="auto" className="flex_center">
            <h1>List of Packages</h1>
          </Col>
          <Col md={3} lg={3} className="rl-table-search">
            <SearchComponent
              placeholder="Search Package"
              label="users_search"
              end_icon={<Search />}
              onSearchComponent={planSearch}
            />
          </Col>
          {(adminRole === "owner" || adminRole === "super_admin") && (
            <Col md="auto">
              <CustomButton
                className="rl-btn-primary"
                onClick={() =>
                  navigate(
                    `/admin/manage-packages/manage-package/custom-package`
                  )
                }
              >
                Create Custom Package
              </CustomButton>
            </Col>
          )}
        </Row>

        <Row className="rl-admin-table rl-custom-pagination">
          <Col className="mt-4">
            <CustomTable
              columns={columns}
              data={rowData}
              isLoading={isLoading}
              manualPagination={false}
            />
          </Col>
        </Row>
      </div>

      {/* delete confirmation */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showPackageDeleteModal}
        close={toggleModalPlanDelete}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle="Delete Package"
        size="sm"
      >
        <Modal.Body className="reset-password">
          <form>
            {/* <Boxes className="modal-icon" /> */}
            <Row className="mb-4">
              <span>Are you sure you want to delete this Package ?</span>
            </Row>
            <ButtonGroup className="my-3">
              <CustomButton
                onClick={deletePlanHandler}
                className="btn btn-primary mx-2"
              >
                Delete
              </CustomButton>
              <CustomButton
                className="btn btn-cancel mx-2"
                onClick={toggleModalPlanDelete}
              >
                Cancel
              </CustomButton>
            </ButtonGroup>
          </form>
        </Modal.Body>
      </CustomModal>
      {/* see list modal */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showPlanServiceModal}
        close={toggleModalPlanService}
        footer={false}
        header={true}
        headerTitle=""
        size="lg"
      >
        <Modal.Body className="reset-password">
          <PlanServiceVariantList editable={false} />
        </Modal.Body>
      </CustomModal>
    </Container>
  );
};

export default PlanList;
