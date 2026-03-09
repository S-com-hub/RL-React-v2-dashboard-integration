import { yupResolver } from "@hookform/resolvers/yup";
import { Checkbox } from "@mui/material";
import React, { Dispatch } from "react";
import { Col, Form, Modal, Row } from "react-bootstrap";
import { X } from "react-bootstrap-icons";
import { Controller, useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { AsyncPaginate } from "react-select-async-paginate";
import { FormLinkedAccount, LinkedAccountSchema } from "../../../admin/pages/ManageUsers/UserProfile/UserSchema";
import { addLinkedAccount, getLinkedAccountList, getLinkedSubAccountList, removeLinkedAccount } from "../../../redux/user/user.actions";
import { selectLinkAccounts, selectLinkSubAccounts } from "../../../redux/user/user.selectors";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { FormInputCheckbox } from "../../../shared/components/FormComponents/FormInputCheckbox";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import CustomTable from "../../../shared/components/Table/CustomTable";
import Title from "../../../shared/components/Title/Title";
import { agentloadOptions } from "../../../utils/LoadOptions";
import { splitOnSpace } from "../../../utils/Split";
import CreditCardContainer from "../../components/CreditCard/CardContainer";
interface LinkedAccountsProps {
  currentUserId;
}

const LinkedAccounts: React.FunctionComponent<LinkedAccountsProps> = ({
  currentUserId,

}) => {
  const dispatch: Dispatch<any> = useDispatch();
  const linkedAccountList = useSelector(selectLinkAccounts);
  const linkedSubAccountList = useSelector(selectLinkSubAccounts);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(6);
  const [currentPageLinkedAccounts, setCurrentPageLinkedAccounts] =
    React.useState<number>(1);
  const [showLinkedAccountModal, setShowLinkedAccountModal] =
    React.useState(false);
  const [deleteType, setDeleteType] = React.useState("");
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
  const [stateIndex, setStateIndex] = React.useState(0);
  // const [changeStateIndex, setChangeStateIndex] = React.useState(0);
  const [showUnlinkAccountModal, setShowUnlinkAccountModal] =
    React.useState(false);
  const linkedAccountstMethods = useForm<FormLinkedAccount>({ resolver: yupResolver(LinkedAccountSchema), });
  // const { handleSubmit: handleSubmitLinkedAccount, control, setValue: setValueLinkedAccount } = linkedAccountstMethods;
  // const toggleModalLinkedAccount = React.useCallback(() => {
  //   setShowLinkedAccountModal((v) => !v);
  // }, []);
  const toggleModalUnlinkAccount = React.useCallback((rowIdx) => {
    setShowUnlinkAccountModal((v) => !v);

  }, []);
  const unlinkClickHandler = (rowIdx) => {
    if (deleteType === "linked") {
      dispatch(removeLinkedAccount(unlinkId && unlinkId, currentUserId))
      setStateIndex(unlinkId)
    } else {
      dispatch(removeLinkedAccount(currentUserId, unlinkId && unlinkId))
      setStateIndex(unlinkId)
    }
    // dispatch(removeLinkedAccount(unlinkId && unlinkId, currentUserId))
    toggleModalUnlinkAccount(rowIdx)
    setUnlinkId(rowIdx)
    setStateIndex(unlinkId)
  }
  const openUnlinkModal = (rowIdx, type) => {
    toggleModalUnlinkAccount(rowIdx)
    setUnlinkId(rowIdx)
    setDeleteType(type)
    setStateIndex(unlinkId)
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
      {
        Header: "Access to my cc",
        accessor: "creditcardCC",
        Cell: (props) => {
          return (
            <div className="rl-table-icon rl-access-checkbox">
              <Checkbox
                className="mb-4"
                // checked={props.row.values.creditcardCC}
                // disabled
                onChange={(e) => { console.log('%cLinkedAccounts.tsx line:149 props.rows.value', 'color: #007acc;', props.row.values.creditcardCC); }}
              />
            </div>
          );
        },
      },
    ],
    []
  );
  // const subAccountColumns = [...columns.slice(0, 4), ...columns.slice(4 + 1)];
  const linkedAccountColumns = [...columns.slice(0, 5)];


  React.useEffect(() => {
    if (linkedAccountList) {
      const LinkedAccountData = linkedAccountList.map((account) => {
        return {
          id: account.id,
          firstName: account.first_name && (account.first_name),
          lastName: account.last_name && (account.last_name),
          email: account.email,
          // creditcardCC: account.creditcard_access === 0 ? false : true,
        };
      });
      setLinkedAccountsGridData(LinkedAccountData);
    }
  }, [linkedAccountList, dispatch, stateIndex]);
  // React.useEffect(() => {
  //   if (linkedSubAccountList) {
  //     const LinkedAccountData = linkedSubAccountList.map((account) => {
  //       return {
  //         id: account.id,
  //         firstName: account.first_name && (account.first_name),
  //         lastName: account.last_name && (account.last_name),
  //         email: account.email,
  //         creditcardCC: account.creditcard_access === 0 ? false : true,
  //       };
  //     });
  //     setLinkedSubAccountsGridData(LinkedAccountData);
  //   }
  // }, [linkedSubAccountList, dispatch, stateIndex]);
  React.useEffect(() => {

    dispatch(getLinkedAccountList());
    dispatch(getLinkedSubAccountList(+currentUserId));

  }, []);
  // const onSubmitLinkedAccounts = (data: FormLinkedAccount) => {
  //   if (data.access_cc == undefined) {
  //     data.access_cc = false
  //   }
  //   const parentId = currentUserId;
  //   const linkedAccountData = {
  //     customerId: data.customerId.value,
  //     access_cc: data.access_cc
  //   }
  //   dispatch(addLinkedAccount(linkedAccountData, parentId))
  //   console.log(linkedAccountData);
  //   toggleModalLinkedAccount()
  //   setStateIndex(data.customerId.value++)
  // };
  return (
    <>
      <Title className="admin-subtitle mb-1">Update Credit Card</Title>
      <div className="rl-creditCard-modify">
        <CreditCardContainer
          from="update-profile"
        // onSubmitDefault={toggleModalCreditCardForm}
        // onCancel={toggleModalCreditCardForm}
        />

      </div>


      <Title className="admin-subtitle mb-1">Linked Accounts</Title>
      <Row className="rl-admin-table rl-custom-pagination">
        <Col className="mt-2 mb-3 rl-linked-table">
          {linkedAccountsGridData.length > 0 ? (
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
              <p>no linked accounts data available</p>
            </div>
          )}
        </Col>
      </Row>
      {/* <Row>
        <Col md={4} className="mb-3">
          <CustomButton
            className="rl-btn-primary"
            onClick={toggleModalLinkedAccount}
          // icon={<Link45deg />}
          >
            Add Linked Account
          </CustomButton>
        </Col>
      </Row> */}
      {/* <Title className="admin-subtitle mb-1">Sub Linked Accounts</Title>
      <Row className="rl-admin-table rl-custom-pagination">
        <Col className="mt-2 mb-3- rl-linked-table">
          {linkedSubAccountsGridData.length > 0 ? (
            <CustomTable
              columns={subAccountColumns}
              data={linkedSubAccountsGridData}
              isLoading={pageDataLinkedAccounts.isLoading}
              manualPagination={true}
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
      </Row> */}

      {/* <CustomModal
        showConfirmCallToAction={true}
        show={showLinkedAccountModal}
        close={toggleModalLinkedAccount}
        footer={false}
        header={true}
        className="rl-custom-modal rl-linked-modal"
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
      </CustomModal> */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showUnlinkAccountModal}
        close={toggleModalUnlinkAccount}
        footer={false}
        header={true}
        className="rl-custom-modal"
        headerTitle="Unlink account"
        size="md"
      >
        <Modal.Body className="reset-password">
          {/* <Title className="modal-title">UNLINK ACCOUNT</Title> */}
          <form>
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
          </form>
        </Modal.Body>
      </CustomModal>
    </>
  );
};

export default LinkedAccounts;
