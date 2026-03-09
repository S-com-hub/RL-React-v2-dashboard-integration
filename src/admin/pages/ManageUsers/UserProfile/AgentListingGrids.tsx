import { yupResolver } from '@hookform/resolvers/yup';
import * as React from 'react';
import { Dispatch } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import OrderService from '../../../../api/order.service';
import { FormRemoveInventory, RemoveInventorySchema } from '../../../../client/pages/OrderHistory/OrderHistorySchema';
import CustomButton from '../../../../shared/components/Button/CustomButton';
import { FilterModel } from '../../../../shared/model/FilterModel';
import { PaginationModel } from '../../../../shared/model/Pagination';
import { shortDate } from '../../../../utils/DateFormat';
import { Row, Col, Modal, Form } from "react-bootstrap";
import { CustomModal } from '../../../../shared/components/Modal/CustomModal';
import CustomTable from '../../../../shared/components/Table/CustomTable';
import Title from '../../../../shared/components/Title/Title';
import { FormInputCheckbox } from '../../../../shared/components/FormComponents/FormInputCheckbox';
import { FormInputTextArea } from '../../../../shared/components/FormComponents/FormInputTextArea';
import { FormInputDate } from '../../../../shared/components/FormComponents/FormInputDate';
import { useLocation } from 'react-router-dom';

interface AgentListingGridsProps {
}

const AgentListingGrids: React.FunctionComponent<AgentListingGridsProps> = () => {
    // state
    const dispatch: Dispatch<any> = useDispatch();
    const location = useLocation();
    // hook-forms
    const methodsRemoveInventory = useForm<FormRemoveInventory>({
        resolver: yupResolver(RemoveInventorySchema),
    });

    const {
        handleSubmit: removeInventoryHandleSubmit,
        control: removeInventoryControl,
    } = methodsRemoveInventory;
    const [currentPageActiveProps, setCurrentPageActiveProps] = React.useState<number>(1);
    const [currentPageClosedProps, setCurrentPageClosedProps] = React.useState<number>(1);
    const [currentPageCancelledProps, setCurrentPageCancelledProps] = React.useState<number>(1);
    const [rowsPerPage, setRowsPerPage] = React.useState<number>(6);
    const [pageDataActiveProps, setPageDataActiveProps] = React.useState({
        rowData: [],
        isLoading: false,
        totalPages: 0,
        totalRows: 0,
    });
    const [pageDataCancelledProps, setPageDataCancelledProps] = React.useState({
        rowData: [],
        isLoading: false,
        totalPages: 0,
        totalRows: 0,
    });
    const [pageDataClosedProps, setPageDataClosedProps] = React.useState({
        rowData: [],
        isLoading: false,
        totalPages: 0,
        totalRows: 0,
    });
    const [showRemoveInventoryModal, setShowRemoveInventoryModal] =
        React.useState(false);
    const toggleInventoryModal = React.useCallback(() => {
        setShowRemoveInventoryModal((v) => !v);
    }, []);
    const columns = React.useMemo(
        () => [
            {
                Header: "id",
                accessor: "id",
                show: false
            },
            {
                Header: "Address",
                accessor: "address",
                flex: 1,
            },
            {
                Header: "Order Date",
                accessor: "orderDate",
                flex: 1,
            },
            {
                Header: "Status",
                accessor: "status",
                flex: 1,
            },
            {
                Header: "Billing Status",
                accessor: "billingStatus",
                flex: 1,
            },
            {
                Header: "Order Total",
                accessor: "orderTotal",
                flex: 1,
            },
            {
                Header: "",
                accessor: "actions",
                disableSortBy: true,
                Cell: (props) => {
                    const rowIdx = props.row.values;
                    return (
                        <div className="rl-table-icon">
                            <span className="text-muted">
                                <CustomButton className="rl-btn-primary"
                                    onClick={toggleInventoryModal}
                                >
                                    remove inventory
                                </CustomButton>
                            </span>
                        </div>
                    );
                },
                flex: 1,
            },
        ],
        []
    );
    const colWithoutButton = React.useMemo(
        () => [
            {
                Header: "id",
                accessor: "id",
                show: false
            },
            {
                Header: "Address",
                accessor: "address",
                flex: 1,
            },
            {
                Header: "Order Date",
                accessor: "orderDate",
                flex: 1,
            },
            {
                Header: "Status",
                accessor: "status",
                flex: 1,
            },
            {
                Header: "Billing Status",
                accessor: "billingStatus",
                flex: 1,
            },
            {
                Header: "City",
                accessor: "city",
                flex: 1,
              },
              {
                Header: "Zip code ",
                accessor: "zipCode",
                flex: 1,
              },
            {
                Header: "Order Total",
                accessor: "orderTotal",
                flex: 1,
            },
        ],
        []
    );
    const formatRowDataActive = (rawData) => {
        if (rawData) {
            const data = rawData.map((order, index) => {
                return {
                    address: order.address,
                    orderDate: shortDate(order.order_date + 'T00:00:00'),
                    status: order.status,
                    billingStatus: order.billing_status,
                    orderTotal: order.order_total,
                    
                };
            });
            return data;
        }
    };
    const formatRowDataClosed = (rawData) => {
        if (rawData) {
            const data = rawData.map((order, index) => {
                return {
                    address: order.address,
                    orderDate: shortDate(order.order_date + 'T00:00:00'),
                    status: order.status,
                    billingStatus: order.billing_status,
                    city:order.city,
                    zipCode:order.zip_code,
                    orderTotal: order.order_total,
                    
                };
            });
            return data;
        }
    };
    const formatRowDataCancelled = (rawData) => {
        if (rawData) {
            const data = rawData.map((order, index) => {
                return {
                    address: order.address,
                    orderDate: shortDate(order.order_date + 'T00:00:00'),
                    status: order.status,
                    city:order.city,
                    zipCode:order.zip_code,
                    billingStatus: order.billing_status,
                    orderTotal: order.order_total,
                };
            });
            return data;
        }
    };
    React.useEffect(() => {
        const pathURL = location.pathname.split("/");
        const pathIndex = pathURL.pop();
        setPageDataActiveProps((prevState) => ({
            ...prevState,
            rowData: [],
            isLoading: true,
        }));
        const paginationDetails: PaginationModel = {
            page: currentPageActiveProps,
            limit: rowsPerPage,
        }
        const filterModel: FilterModel = {
            paginationDetails: paginationDetails,
            filterParams: "active,new,needs_scheduled,awaiting_confirmation,On Hold,reschedule"
        }
        OrderService.getUserOrderListByCustomerId(filterModel, +pathIndex).then(
            (response) => {
                setPageDataActiveProps({
                    isLoading: false,
                    rowData: formatRowDataActive(response.orderList),
                    totalPages: response.paginationDetails.totalPages && response.paginationDetails.totalPages,
                    totalRows: response.paginationDetails.totalCount && response.paginationDetails.totalCount,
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
    }, [currentPageActiveProps, dispatch]);
    React.useEffect(() => {
        const pathURL = location.pathname.split("/");
        const pathIndex = pathURL.pop();
        setPageDataClosedProps((prevState) => ({
            ...prevState,
            rowData: [],
            isLoading: true,
        }));
        const paginationDetails: PaginationModel = {
            page: currentPageClosedProps,
            limit: rowsPerPage,
        }
        const filterModel: FilterModel = {
            paginationDetails: paginationDetails,
            filterParams: "closed"
        }
        OrderService.getUserOrderListByCustomerId(filterModel, +pathIndex).then(
            (response) => {
                setPageDataClosedProps({
                    isLoading: false,
                    rowData: formatRowDataClosed(response.orderList),
                    totalPages: response.paginationDetails.totalPages && response.paginationDetails.totalPages,
                    totalRows: response.paginationDetails.totalCount && response.paginationDetails.totalCount,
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
    }, [currentPageClosedProps, dispatch, colWithoutButton]);
    React.useEffect(() => {
        const pathURL = location.pathname.split("/");
        const pathIndex = pathURL.pop();
        setPageDataCancelledProps((prevState) => ({
            ...prevState,
            rowData: [],
            isLoading: true,
        }));
        const paginationDetails: PaginationModel = {
            page: currentPageCancelledProps,
            limit: rowsPerPage,
        }
        const filterModel: FilterModel = {
            paginationDetails: paginationDetails,
            filterParams: "cancelled"
        }
        OrderService.getUserOrderListByCustomerId(filterModel, +pathIndex).then(
            (response) => {
                setPageDataCancelledProps({
                    isLoading: false,
                    rowData: formatRowDataCancelled(response.orderList),
                    totalPages: response.paginationDetails.totalPages && response.paginationDetails.totalPages,
                    totalRows: response.paginationDetails.totalCount && response.paginationDetails.totalCount,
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
    }, [currentPageCancelledProps, dispatch, colWithoutButton]);

    const onSubmitRemoveInventory = (data: FormRemoveInventory) => {
        //console.log(JSON.stringify(data, null, 2));
        // dispatch(update(UpdateUsernameData, currentUserId));
        toggleInventoryModal();
    };

    return (
        <div className="rl-agentprofile-table">
            <div className="order-history-content mt-5 mb-0">
                <Title>Active Properties</Title>
                <Row className="rl-admin-table rl-custom-pagination">
                    <Col className="mt-2 mb-5">
                        {
                            pageDataActiveProps.rowData.length > 0 ? <CustomTable
                                columns={columns}
                                data={pageDataActiveProps.rowData}
                                isLoading={pageDataActiveProps.isLoading}
                                manualPagination={false}
                                getSelectedPage={setCurrentPageActiveProps}
                                totalRows={pageDataActiveProps.totalRows}
                                rowsPerPage={rowsPerPage}
                                currentPage={currentPageActiveProps}
                            /> : <div className="rl-nodata-content">
                                <p>no active property data available</p>
                            </div>
                        }
                    </Col>
                </Row>
                <Title>Closed Properties</Title>
                <Row className="rl-admin-table rl-custom-pagination">
                    <Col className="mt-2 mb-5">
                        {pageDataClosedProps.rowData.length > 0 ? <CustomTable
                            columns={colWithoutButton}
                            data={pageDataClosedProps.rowData}
                            isLoading={pageDataClosedProps.isLoading}
                            manualPagination={false}
                            getSelectedPage={setCurrentPageClosedProps}
                            totalRows={pageDataClosedProps.totalRows}
                            rowsPerPage={rowsPerPage}
                            currentPage={currentPageClosedProps}
                        /> : <div className="rl-nodata-content">
                            <p>no closed property data available</p>
                        </div>}
                    </Col>
                </Row>
                <Title>Canceled Properties</Title>
                <Row className="rl-admin-table rl-custom-pagination">
                    <Col className="mt-2 mb-5">
                        {pageDataCancelledProps.rowData.length > 0 ? <CustomTable
                            columns={colWithoutButton}
                            data={pageDataCancelledProps.rowData}
                            isLoading={pageDataCancelledProps.isLoading}
                            manualPagination={false}
                            getSelectedPage={setCurrentPageCancelledProps}
                            totalRows={pageDataCancelledProps.totalRows}
                            rowsPerPage={rowsPerPage}
                            currentPage={currentPageCancelledProps}
                        /> : <div className="rl-nodata-content">
                            <p>no cancelled property data available</p>
                        </div>
                        }
                    </Col>
                </Row>
                <CustomModal
                    showConfirmCallToAction={true}
                    show={showRemoveInventoryModal}
                    close={toggleInventoryModal}
                    footer={false}
                    header={true}
                    headerTitle="Remove Inventory"
                    size="md"
                    className="rl-custom-modal"
                >
                    <Modal.Body className="reset-password">
                        {/* <Title className="modal-title">Remove Inventory</Title> */}
                        <Form
                            onSubmit={removeInventoryHandleSubmit(onSubmitRemoveInventory)}
                        >
                            <h4 className="rl-remove-text">Remove:</h4>
                            <Row className="rl-notification-list">
                                <Col xs={12} md={4} className="my-md-auto order-2 order-md-1">
                                    <FormInputCheckbox
                                        name="post_sign"
                                        control={removeInventoryControl}
                                        label="Post/Sign"
                                    />
                                </Col>

                            </Row>
                            <Row className="rl-notification-list">
                                <Col xs={12} md={4} className="my-md-auto order-2 order-md-1">
                                    <FormInputCheckbox
                                        name="lockbox"
                                        control={removeInventoryControl}
                                        label="Lockbox"
                                    />
                                </Col>
                            </Row>
                            <Row className="rl-notification-list">
                                <Col xs={12} md={4} className="my-md-auto order-2 order-md-1">
                                    <FormInputCheckbox
                                        name="rider"
                                        control={removeInventoryControl}
                                        label="Rider"
                                    />
                                </Col>
                            </Row>
                            <Row>
                                <Col xs={12} md={8} lg={8} className="form-group select-agent">
                                    <FormInputDate
                                        type="date"
                                        name="removalDate"
                                        label="Removal Date"
                                        control={removeInventoryControl}
                                    />
                                </Col>
                            </Row>
                            <Row>
                                <Col xs={12} md={12} lg={12}>
                                    <FormInputTextArea
                                        name="otherInstructions"
                                        control={removeInventoryControl}
                                        label="Other Instructions"
                                    />
                                </Col>
                            </Row>
                            <Row>
                                <Col className="mb-4 mt-4 rl-modal-btn">
                                    <CustomButton type="submit" className="mx-2 rl-btn-primary">
                                        Remove
                                    </CustomButton>
                                    <CustomButton className="mx-2 rl-btn-secondary" onClick={toggleInventoryModal}>
                                        Cancel
                                    </CustomButton>
                                </Col>
                            </Row>
                        </Form>
                    </Modal.Body>
                </CustomModal>
            </div>
        </div>
    );
}

export default AgentListingGrids;