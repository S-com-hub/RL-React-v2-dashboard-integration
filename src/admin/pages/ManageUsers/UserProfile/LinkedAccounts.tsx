import { yupResolver } from "@hookform/resolvers/yup";
import { Checkbox } from "@mui/material";
import * as React from "react";
import { Dispatch } from "react";
import { ButtonGroup, Col, Form, Modal, Row } from "react-bootstrap";
import { PencilFill, X } from "react-bootstrap-icons";
import { Controller, useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { AsyncPaginate } from "react-select-async-paginate";
import { addLinkedAccount, addLinkedAccountAdmin, removeLinkedAccountByAdmin, removeSubLinkedAccountByAdmin } from "../../../../redux/user/user.actions";
import CustomButton from "../../../../shared/components/Button/CustomButton";
import { FormInputCheckbox } from "../../../../shared/components/FormComponents/FormInputCheckbox";
import { CustomModal } from "../../../../shared/components/Modal/CustomModal";
import CustomTable from "../../../../shared/components/Table/CustomTable";
import Title from "../../../../shared/components/Title/Title";
import { agentloadOptions } from "../../../../utils/LoadOptions";
import { splitOnSpace } from "../../../../utils/Split";
import { FormLinkedAccount, LinkedAccountSchema } from "./UserSchema";
import CreditCardContainer from "../../../../client/components/CreditCard/CardContainer";

interface LinkedAccountsListProps {
    linkedAccountData: any
    linkedSubAccountData: any
    currentUserId: number
}

const LinkedAccountsList: React.FunctionComponent<
    LinkedAccountsListProps
> = ({ linkedAccountData, currentUserId, linkedSubAccountData }) => {
    const dispatch: Dispatch<any> = useDispatch();
    const linkedAccountstMethods = useForm<FormLinkedAccount>({ resolver: yupResolver(LinkedAccountSchema), });
    const { handleSubmit: handleSubmitLinkedAccount, control, setValue: setValueLinkedAccount } = linkedAccountstMethods;

    const [rowsPerPage, setRowsPerPage] = React.useState<number>(6);
    const [pageDataLinkedAccounts, setPageDataLinkedAccounts] = React.useState({
        rowData: [],
        isLoading: false,
        // totalPages: 0,
        // totalRows: 0,
    });
    const [linkedAccountsGridData, setLinkedAccountsGridData] = React.useState(
        []);
    const [linkedSubAccountsGridData, setLinkedSubAccountsGridData] = React.useState(
        []);
    const [unlinkId, setUnlinkId] = React.useState(0);
    const [deleteType, setDeleteType] = React.useState("");
    const [currentPageLinkedAccounts, setCurrentPageLinkedAccounts] =
        React.useState<number>(1);
    const [showLinkedAccountModal, setShowLinkedAccountModal] =
        React.useState(false);
    const [showUnlinkAccountModal, setShowUnlinkAccountModal] =
        React.useState(false);
    const toggleModalLinkedAccount = React.useCallback(() => {
        setShowLinkedAccountModal((v) => !v);
    }, []);
    const toggleModalUnlinkAccount = React.useCallback((rowIdx) => {
        setShowUnlinkAccountModal((v) => !v);
    }, []);
    const unlinkClickHandler = (rowIdx) => {
        if (deleteType === "linked") {
            dispatch(removeLinkedAccountByAdmin(unlinkId && unlinkId, currentUserId))
        } else {
            dispatch(removeSubLinkedAccountByAdmin(currentUserId, unlinkId && unlinkId))
        }
        // dispatch(removeLinkedAccount(unlinkId && unlinkId, currentUserId))
        toggleModalUnlinkAccount(rowIdx)
        setUnlinkId(rowIdx)
    }
    const openUnlinkModal = (rowIdx, type) => {
        toggleModalUnlinkAccount(rowIdx)
        setUnlinkId(rowIdx)
        setDeleteType(type)
    }
    const columns = React.useMemo(
        () => [
            {
                Header: " id",
                accessor: "id",
                show: false,
            },
            {
                Header: " First Name",
                accessor: "firstName",
                flex: 1,
            },
            {
                Header: "Last Name",
                accessor: "lastName",
                flex: 1,
            },

            {
                Header: "Email",
                accessor: "email",
                flex: 1,
            },
            {
                Header: "Unlink",
                accessor: "unlink",
                disableSortBy: true,
                Cell: (props) => {
                    const rowIdx = props.row.values.id;
                    return (
                        <div className="rl-table-icon">
                            <span className="text-muted">
                                {linkedAccountsGridData && (
                                    <CustomButton
                                        className="rl-delete-icon"
                                        onClick={() => openUnlinkModal(rowIdx, "linked")} icon={<X />} />
                                )}
                            </span>
                        </div>
                    );
                },
            },
            {
                Header: "Unlink Sub Account",
                accessor: "unlinkSub",
                disableSortBy: true,
                Cell: (props) => {
                    const rowIdx = props.row.values.id;
                    return (
                        <div className="rl-table-icon">
                            <span className="text-muted">
                                {linkedAccountsGridData && (
                                    <CustomButton
                                        className="rl-delete-icon"
                                        onClick={() => openUnlinkModal(rowIdx, "subLinked")} icon={<X />} />
                                )}
                            </span>
                        </div>
                    );
                },
            },
            // {
            //     Header: "Access to my cc",
            //     accessor: "creditcardCC",
            //     disableSortBy: true,
            //     Cell: (props) => {
            //         return (
            //             <div className="rl-table-icon rl-access-checkbox">
            //                 <Checkbox
            //                     className="mb-4"
            //                     checked={props.row.values.creditcardCC}
            //                     disabled
            //                 />
            //             </div>
            //         );
            //     },
            // },
        ],
        []
    );
    const subAccountColumns = [...columns.slice(0, 4), ...columns.slice(4 + 1)];
    const linkedAccountColumns = [...columns.slice(0, 5), ...columns.slice(5 + 1)];

    React.useEffect(() => {
        if (linkedAccountData) {
            const LinkedAccountData = linkedAccountData.map((account) => {
                return {
                    id: account.id,
                    firstName: account.name && splitOnSpace(account.name)[0],
                    lastName: account.name && splitOnSpace(account.name)[1],
                    email: account.email,
                    creditcardCC: account.creditcard_access === 0 ? false : true,
                };
            });
            setLinkedAccountsGridData(LinkedAccountData);
        }
    }, [linkedAccountData, dispatch]);
    React.useEffect(() => {
        if (linkedSubAccountData) {
            const LinkedAccountData = linkedSubAccountData.map((account) => {
                return {
                    id: account.id,
                    firstName: account.name && splitOnSpace(account.name)[0],
                    lastName: account.name && splitOnSpace(account.name)[1],
                    email: account.email,
                    creditcardCC: account.creditcard_access === 0 ? false : true,
                };
            });
            setLinkedSubAccountsGridData(LinkedAccountData);
        }
    }, [linkedSubAccountData, dispatch]);
    const onSubmitLinkedAccounts = (data: FormLinkedAccount) => {
        if (data.access_cc == undefined) {
            data.access_cc = false
        }
        const parentId = currentUserId;
        const linkedAccountData = {
            customerId: data.customerId.value,
            access_cc: data.access_cc
        }
        dispatch(addLinkedAccountAdmin(linkedAccountData, parentId))
        toggleModalLinkedAccount()
    };
    return (
        <div>
            <Title className="rl-table-title mt-5 mb-1">Update Credit Card</Title>
            <div className="rl-creditCard-modify">
                <CreditCardContainer
                    from="update-profile"
                // onSubmitDefault={toggleModalCreditCardForm}
                // onCancel={toggleModalCreditCardForm}
                />

            </div>
            <Title className="rl-table-title mt-5">Linked Accounts</Title>
            <Row className="rl-admin-table rl-custom-pagination rl-linkedaccount-table">
                <Col className="mt-2 mb-3">
                    {linkedAccountData.length > 0 ? (
                        <CustomTable
                            columns={linkedAccountColumns}
                            data={linkedAccountsGridData}
                            isLoading={pageDataLinkedAccounts.isLoading}
                            manualPagination={false}
                            getSelectedPage={setCurrentPageLinkedAccounts}
                            // totalRows={pageDataLinkedAccounts.totalRows}
                            rowsPerPage={rowsPerPage}
                            currentPage={currentPageLinkedAccounts}
                        />
                    ) : (
                        <div className="rl-nodata-content">
                            <p>no link accounts data available</p>
                        </div>
                    )}
                </Col>
            </Row>
            <Row>
                <Col md={4} className="mb-5">
                    <CustomButton
                        className="rl-btn-primary"
                        onClick={toggleModalLinkedAccount}
                    // icon={<Link45deg />}
                    >
                        Add Linked Account
                    </CustomButton>
                </Col>
            </Row>
            {/*<Title className="rl-table-title">Linked Sub Accounts</Title>
            <Row className="rl-admin-table rl-custom-pagination rl-sublinked-table">
                <Col className="mt-2 mb-3">
                    {linkedSubAccountsGridData.length > 0 ? (
                        <CustomTable
                            columns={subAccountColumns}
                            data={linkedSubAccountsGridData}
                            isLoading={pageDataLinkedAccounts.isLoading}
                            manualPagination={false}
                            getSelectedPage={setCurrentPageLinkedAccounts}
                            // totalRows={pageDataLinkedAccounts.totalRows}
                            rowsPerPage={rowsPerPage}
                            currentPage={currentPageLinkedAccounts}
                        />
                    ) : (
                        <div className="rl-nodata-content">
                            <p>no linked accounts data available</p>
                        </div>
                    )}
                </Col>
            </Row>*/}
            <CustomModal
                showConfirmCallToAction={true}
                show={showLinkedAccountModal}
                close={toggleModalLinkedAccount}
                footer={false}
                header={true}
                className="rl-custom-modal"
                headerTitle="Results"
                size="lg"
            >
                <Modal.Body className="reset-password mdl-py-5 mb-4">
                    <Title className="rl-table-title">Linked Accounts</Title>
                    <Form className="rl-admin-form" onSubmit={handleSubmitLinkedAccount(onSubmitLinkedAccounts)} >
                        <Col className="form-group rl-dropdown-content">
                            <Form.Label>Assign Agent</Form.Label>
                            <Controller
                                control={control}
                                name="customerId"
                                render={({ field: { value, onChange } }) => (
                                    <AsyncPaginate
                                        value={value}
                                        loadOptions={agentloadOptions}
                                        onChange={onChange}
                                        placeholder="Select agents"
                                        additional={{
                                            page: 1,
                                        }}
                                    />
                                )}
                            />
                        </Col>
                        <FormInputCheckbox
                            name="access_cc"
                            control={control}
                            label="Access my CC"
                        />
                        <Row>
                            <Col>
                                <CustomButton type="submit" className="rl-btn-primary">
                                    Link Account
                                </CustomButton>
                            </Col>
                        </Row>
                    </Form>
                </Modal.Body>
            </CustomModal>
            <CustomModal
                showConfirmCallToAction={true}
                show={showUnlinkAccountModal}
                close={toggleModalUnlinkAccount}
                footer={false}
                header={true}
                className="rl-custom-modal"
                headerTitle="Unlink account"
                size="sm"
            >
                <Modal.Body className="reset-password">
                    {/* <Title className="modal-title">UNLINK ACCOUNT</Title> */}
                    <Form>
                        <Row>
                            <span>
                                This account will no longer be able to place orders on your
                                behalf
                            </span>
                        </Row>

                        {/* <h4>
            This account will no longer be able to place orders on your
            behalf
          </h4> */}
                        <Row>
                            <Col className="mb-4 mt-4 rl-modal-btn">
                                <CustomButton className="mx-2 rl-btn-primary" onClick={() => unlinkClickHandler(unlinkId)}>Confirm</CustomButton>{" "}
                                <CustomButton
                                    className="mx-2 rl-btn-secondary"
                                    onClick={toggleModalUnlinkAccount}
                                >
                                    Cancel
                                </CustomButton>
                            </Col>
                        </Row>
                    </Form>
                </Modal.Body>
            </CustomModal>
        </div>
    );
};

export default LinkedAccountsList;
