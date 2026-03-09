import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";
// redux
import { useDispatch, useSelector } from "react-redux";
import { selectCurrentUserRole } from "../../../../redux/auth/auth.selectors";
import { getPackageById, getPlans } from "../../../../redux/plan/plan.actions";
import AffiliateService from "../../../../api/affiliate.service";
// models
// ui
import SearchComponent from "../../../components/Search/Search";
import CustomTable from "../../../components/Table/CustomTable";
import PositionCell from "../../../components/Table/Cell/PositionCell";
import CustomButton from "../../../components/Button/CustomButton";
import Title from "../../../components/Title/Title";
import { PaginationModel } from "../../../model/Pagination";
import { FilterModel } from "../../../model/FilterModel";
import { ButtonGroup, Col, Container, Form, Modal, Row } from "react-bootstrap";
import FormInputText from "../../../components/FormComponents/FormInputText";
import { CustomModal } from "../../../components/Modal/CustomModal";
import { BoxSeam, PencilFill, Eye, Search, X, WindowStack, WindowSplit } from "react-bootstrap-icons";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { LandingPageForm, LandingPageSchema } from "../../../model/LandingPageSchema";
import { 
    getLandingPages,
    getLandingPageById,
    getDefaultLandingPageBinding, 
    addLandingPage,
    deleteLandingPage
} from "../../../../redux/affiliate/affiliate.actions";
import TokenService from "../../../../api/token.service"
import { LandingPageModel } from "../../../model/LandingPageModel";
import { is } from "date-fns/locale";
import { LandingPageBindingModel } from "../../../model/LandingPageBindingModel";
import { LandingPageComponentBindingModel } from "../../../model/LandingPageComponentBindingModel";
import { toast } from "react-toastify";
import FormInputTextArea from "../../../components/FormComponents/FormInputTextArea";
import { LandingPageSource, LandingPageSourceLabel } from "../../../../enums/landing-page-source.enum";
import { ref } from "yup";
import { selectLandingPage } from "../../../../redux/affiliate/affiliate.selectors";

interface LandingPageListProps {}

const LandingPageList: React.FunctionComponent<LandingPageListProps> = () => {
  // state
  const dispatch: Dispatch<any> = useDispatch();
  const adminRole = useSelector(selectCurrentUserRole);
  // navigate
  let navigate = useNavigate();

  //  useState
  const [rowData, setRowData] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  // search
  const [searchParamData, setSearchParamData] = React.useState("");
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(100);
  const [refreshCount, setRefreshCount] = React.useState<number>(0);

  // package Delete Confirmation
  const [showDeleteModal, setShowDeleteModal] =
    React.useState(false);
  const [showCreateModal, setShowCreateModal] =
    React.useState(false);
  const toggleModalDelete = React.useCallback(() => {
    setShowDeleteModal((v) => !v);
  }, []);
  const toggleModalCreate = React.useCallback(() => {
    setShowCreateModal((v) => !v);
  }, []);

  const methods = useForm<LandingPageForm>({
    resolver: yupResolver(LandingPageSchema()),
  });
  const { handleSubmit, control, reset, setValue, getValues, watch } = methods;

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
        Header: " Title",
        accessor: "title",
        flex: 1,
      },
      {
        Header: " Description",
        accessor: "description",
        flex: 1,
      },
      {
        Header: "Editable",
        accessor: "editable",
        show: false,
      },
      {
        Header: "Source Type",
        accessor: "source_type",
        flex: 1,
      },
      {
        Header: "Edit / Preview / Delete",
        disableSortBy: true,
        show: adminRole == "owner",
        accessor: "actions",
        Cell: (props) => {
          const rowIdx = props.row.values;
          return (
            <div className="rl-table-icon">
              <span className="text-muted">
                <ButtonGroup>
                  <CustomButton
                    icon={<PencilFill className="mx-2" />}
                    disabled={!rowIdx.editable}
                    onClick={() => handleEdit(rowIdx.id)}
                  ></CustomButton>
                  <CustomButton
                    icon={<Eye className="mx-2" />}
                    onClick={() => handlePreview(rowIdx.id)}
                  ></CustomButton>
                  <CustomButton
                    className="rl-delete-icon"
                    icon={<X className="mx-2" />}
                    onClick={() => handleDelete(rowIdx.id)}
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
      const data = rawData.map((rowData) => {
        return {
          id: rowData.id,
          name: rowData.name,
          title: rowData.title,
          description: rowData.description,
          editable: !isStockTemplate(rowData),
          source_type: LandingPageSourceLabel(rowData.source_type),
        };
      });

      return data;
    }
  };

  React.useEffect(() => {
    setIsLoading(true);
    setRowData([]);
    let paginationDetails: PaginationModel;
    paginationDetails = {
        page: 1,
        limit: rowsPerPage,
    };
    const filterModel: FilterModel = {
      searchParams: searchParamData,
      paginationDetails: paginationDetails,
    };

    AffiliateService.getLandingPageList(filterModel).then(
      (response) => {
        setIsLoading(false);
        setRowData(formatRowData(response.list));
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
  }, [dispatch, searchParamData, refreshCount]);

  const search = (e: any) => {
    setSearchParamData(e.target.value);
  };

  const handleDelete = (id: number) => {
    dispatch(getLandingPageById(id));
    toggleModalDelete();
  };

  const selectedLandingPage: LandingPageModel = useSelector(selectLandingPage);

  const deleteHandler = () => {
    if(selectedLandingPage) {
      AffiliateService.deleteLandingPage(selectedLandingPage.id).then((response) => {
        if (response) {
          toast.success(`Landing Page ${selectedLandingPage.name} deleted.`);
          setRefreshCount(refreshCount + 1);
        }
      }).catch((error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        toast.warning(message, { autoClose: false });
      });
    }
    toggleModalDelete();
  };

  function isStockTemplate(template: LandingPageModel) {
    return template.source_type == LandingPageSource.stock;
  }

  const handleEdit = async (id: number) => {
    const landingPage : LandingPageModel = await AffiliateService.getLandingPageById(id);
    const user = TokenService.getUser();
    const baseUrl = "https://builder.io/content/";
    const contentId = landingPage.content_id;
    if(contentId) {
      const editUrl = `${baseUrl}${contentId}/edit`;

      // The preview for the editor is served from the design server, a NextJS server.  This is done because the builder.io visual editor seems to require
      // server side-rendering which is not possible in a CRA app where this code resides.

      const previewBaseUrl = process.env.REACT_APP_DESIGN_SERVER_URL;
      const previewUrl = `${previewBaseUrl}/landing-page/${landingPage.name}`;

      // This preview URL uses the current server to serve the page to be edited.  This is the preferred way to serve previews to the builder.io
      // visual editor but does not seem to work because the page is rendered client-side.  This approach is preferred since it would obviate the need
      // for the design server.

      // const previewBaseUrl = process.env.REACT_APP_BASE_URL;
      // const previewUrl = `${previewBaseUrl}/#/affiliate/landing-page/${landingPage.id}/preview`;

      const encodedPreviewUrl = encodeURIComponent(previewUrl);
      const query = `?overridePreviewUrl=${encodedPreviewUrl}`;
      console.log('Opening Builder.io editor at URL:', editUrl + query);
      const w = window.open(editUrl + query, "_blank");
    } else {
      toast.warning("This landing page does not have a Builder.io content ID.");
    }
  };

  const handlePreview = async (id: number) => {
    const landingPage = await AffiliateService.getLandingPageById(id);
    if(landingPage) {
      await dispatch(getDefaultLandingPageBinding(landingPage.name));
      if(isStockTemplate(landingPage)) {
        navigate(`/affiliate/landing-page/${landingPage.name}`);
      } else {
        navigate(`/affiliate/landing-page/${id}/preview`);
      }
    }
  };

  const landingPageBinding: LandingPageBindingModel = useSelector(
    (state: any) => state.affiliate.landingPageBinding
  );

  const defaultComponentProps = {
      visible: true,
  };

  const onSubmit = async (data: LandingPageModel) => {
    toast.dismiss();
    data.source_type = LandingPageSource.builderio;
    AffiliateService.addLandingPage(data).then((response) => {
      if (response) {
        const landingPage = response.data;
        toast.success(`Landing Page ${landingPage.name} creation complete.  Edit page to add content.`);
        toggleModalCreate();
        setRefreshCount(refreshCount + 1);
      }
    }).catch((error) => {
      const message =
        (error.response &&
          error.response.data &&
          error.response.data.message) ||
        error.message ||
        error.toString();
      toast.warning(message, { autoClose: false });
    });
  }

  return (
    <Container fluid className="rl-advertisement-section">
      <Title className="admin-subtitle rl-admin-heading" icon={<WindowSplit />}>
        <span className="rl-admim-title rl-page-title">Landing Page Templates</span>
      </Title>

      <div className="rl-admins-list rl-common-content">
        <Row className="rl-table-header mb-4">
          <Col md="auto" className="flex_center">
            <h1>List of Landing Page Templates</h1>
          </Col>
          <Col md={3} lg={3} className="rl-table-search">
            <SearchComponent
              placeholder="Search Landing Page"
              label="users_search"
              end_icon={<Search />}
              onSearchComponent={search}
            />
          </Col>
          {(adminRole === "owner" || adminRole === "super_admin") && (
            <Col md="auto">
              <CustomButton
                className="rl-btn-primary"
                onClick={() => toggleModalCreate()}
              >
                Create Landing Page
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

      <CustomModal
        showConfirmCallToAction={true}
        show={showDeleteModal}
        close={toggleModalDelete}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle="Delete Landing Page"
        size="sm"
      >
        <Modal.Body className="delete-landing-page">
          <form>
            {/* <Boxes className="modal-icon" /> */}
            <Row className="mb-4">
              <h3>Are you sure you want to delete Landing Page {selectedLandingPage?.name}?</h3>
            </Row>
            <ButtonGroup className="my-3">
              <CustomButton
                onClick={deleteHandler}
                className="btn btn-primary mx-2"
              >
                Delete
              </CustomButton>
              <CustomButton
                className="btn btn-cancel mx-2"
                onClick={toggleModalDelete}
              >
                Cancel
              </CustomButton>
            </ButtonGroup>
          </form>
        </Modal.Body>
      </CustomModal>

      <CustomModal
        showConfirmCallToAction={true}
        show={showCreateModal}
        close={toggleModalCreate}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle="Create Landing Page"
        size="md"
      >
        <Modal.Body className="create-landing-page">
          <Form
            onSubmit={handleSubmit(onSubmit)}
            className="form"
            autoComplete="off"
            >
            <Row className="mb-4">
              <Col md={12} xs={12} className="form-group rl-asterisk-input">
                <FormInputText
                  name="name"
                  label="Landing Page Name"
                  control={control}
                  placeholder="Enter Landing Page Name"
                  maxLength={32}
                  onChange={(e) => {
                    setValue("name", e.target.value);
                  }}
                />
              </Col>
              <Col md={12} xs={12} className="form-group rl-asterisk-input">
                <FormInputText
                  name="title"
                  label="Landing Page Title"
                  control={control}
                  placeholder="Enter Landing Page Title"
                  maxLength={255}
                  onChange={(e) => {
                    setValue("title", e.target.value);
                  }}
                />
              </Col>
              <Col md={12} xs={12} className="form-group">
                <FormInputTextArea
                  name="description"
                  label="Landing Page Description"
                  control={control}
                  placeholder="Enter Landing Page Description"
                  maxLength={255}
                  onChange={(e) => {
                    setValue("description", e.target.value);
                  }}
                />
              </Col>
            </Row>
            <ButtonGroup className="my-3">
              <CustomButton
                type="submit"
                className="btn btn-primary mx-2"
              >
                Create
              </CustomButton>
              <CustomButton
                className="btn btn-cancel mx-2"
                onClick={toggleModalCreate}
              >
                Cancel
              </CustomButton>
            </ButtonGroup>
          </Form>
        </Modal.Body>
      </CustomModal>
    </Container>
  );
};

export default LandingPageList;
