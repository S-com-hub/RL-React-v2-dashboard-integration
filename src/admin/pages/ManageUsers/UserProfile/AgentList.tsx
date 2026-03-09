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
import { Row, Col } from "react-bootstrap";
import CustomTable from '../../../../shared/components/Table/CustomTable';
import Title from '../../../../shared/components/Title/Title';
import UserService from '../../../../api/user.service';
import { PencilFill } from 'react-bootstrap-icons';
import { useNavigate } from 'react-router-dom';

interface AgentListProps {
    currentUserId: number;
}

const AgentList: React.FunctionComponent<AgentListProps> = ({
    currentUserId
}) => {
    // state
    const dispatch: Dispatch<any> = useDispatch();
    let navigate = useNavigate();

    // hook-forms
    const [currentPage, setCurrentPage] = React.useState<number>(1);
    const [rowsPerPage, setRowsPerPage] = React.useState<number>(6);
    const [pageData, setPageData] = React.useState({
        rowData: [],
        isLoading: false,
        totalPages: 0,
        totalRows: 0,
    });

    const handleNavigateAgentProfile = (id: number) => {
        navigate(`/admin/manage-users/manage-user/${id}`)
        window.location.reload();
    };
    const columns = React.useMemo(
        () => [
            {
                Header: "id",
                accessor: "id",
                show: false
            },
            {
                Header: "Name",
                accessor: "firstName",
                flex: 1,
            },
            {
                Header: "Mobile",
                accessor: "mobile",
                flex: 1,
            },
            {
                Header: "Email",
                accessor: "email",
                flex: 1,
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
                                <CustomButton className="rl-btn-primary"
                                    icon={<PencilFill className="mx-2" />}
                                    onClick={() => handleNavigateAgentProfile(rowIdx.id)}
                                />

                            </span>
                        </div>
                    );
                },
                flex: 1,
            },
        ],
        []
    );
    const formatRowDataActive = (rawData) => {
        if (rawData) {
            const data = rawData.map((agent, index) => {
                return {
                    id: agent.id,
                    firstName: agent.name,
                    mobile: agent.phone,
                    email: agent.username,
                };
            });
            return data;
        }
    };
    React.useEffect(() => {
        const pathURL = location.pathname.split("/");
        const pathIndex = pathURL.pop();
        setPageData((prevState) => ({
            ...prevState,
            rowData: [],
            isLoading: true,
        }));
        const paginationDetails: PaginationModel = {
            page: currentPage,
            limit: rowsPerPage,
        }
        const filterModel: FilterModel = {
            paginationDetails: paginationDetails,
            filterObj: {
                brokerageId: currentUserId,
            }
        }
        UserService.getUserList(filterModel).then(
            (response) => {
                setPageData({
                    isLoading: false,
                    rowData: formatRowDataActive(response.userList),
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
    }, [currentPage, dispatch]);


    return (
        <div className="rl-agentprofile-table">
            <div className="order-history-content mt-5 mb-0">
                <Title>Agents</Title>
                <Row className="rl-admin-table rl-custom-pagination">
                    <Col className="mt-2 mb-5">
                        {
                            pageData.rowData.length > 0 ? <CustomTable
                                columns={columns}
                                data={pageData.rowData}
                                isLoading={pageData.isLoading}
                                manualPagination={false}
                                getSelectedPage={setCurrentPage}
                                totalRows={pageData.totalRows}
                                rowsPerPage={rowsPerPage}
                                currentPage={currentPage}
                            /> : <div className="rl-nodata-content">
                                <p>no agents available</p>
                            </div>
                        }
                    </Col>
                </Row>
            </div>
        </div>
    );
}

export default AgentList;