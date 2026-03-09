import { yupResolver } from "@hookform/resolvers/yup";
import * as React from "react";
import { Dispatch } from "react";
import { ButtonGroup, Col, Form, Modal, Row } from "react-bootstrap";
import { PencilFill, X } from "react-bootstrap-icons";
import { useForm, useWatch } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import OtherContactService from "../../../../api/otherContact.service";
import {
  intentTypeOptions,
  notificationTypeOptions,
} from "../../../../constants/Consts";
import { toggleRequestStatusOtherContact } from "../../../../redux/status/status.actions";
import { RootState } from "../../../../redux/store";
import {
  addOtherContact,
  deleteOtherContact,
  editOtherContactList,
} from "../../../../redux/user/user.actions";
import CustomButton from "../../../../shared/components/Button/CustomButton";
import { FormInputMultiCheckbox } from "../../../../shared/components/FormComponents/FormInputMultiCheckbox";
import { FormInputText } from "../../../../shared/components/FormComponents/FormInputText";
import { CustomModal } from "../../../../shared/components/Modal/CustomModal";
import CustomTable from "../../../../shared/components/Table/CustomTable";
import Title from "../../../../shared/components/Title/Title";
import { FilterModel } from "../../../../shared/model/FilterModel";
import { PaginationModel } from "../../../../shared/model/Pagination";
import {
  addUnderscore,
  makeUpperCaseAfterCommas,
  numsOnly,
  removeUnderscore,
} from "../../../../utils/TextFormat";
import { formatPhoneNumber } from "../../../../utils/Validations";
import { FormOtherContact, OtherContactSchema } from "./UserSchema";
import { FormInputDropdown } from "../../../../shared/components/FormComponents/FormInputDropdown";
import { addPropertyDetail } from "../../../../redux/order/order.actions";
import { PropertyDetailModel } from "../../../../client/model/PropertyDetail";

interface OtherContactsEdit {
  email: string;
  firstName: string;
  emailNotification?: any;
  id: number;
  lastName: string;
  phone: string;
  customer_id: number;
  contact_id: number;
  email_contact_id: number;
  email_type: string;
  customer_email_id: number;
}
interface OtherContactsListProps {
  userType: string;
  userId: number;
  setFirstIndexOtherData?: any;
  showTitle?: boolean;
  userEmail?: string;
}

const OtherContactsList: React.FunctionComponent<OtherContactsListProps> = ({
  userType,
  userId,
  setFirstIndexOtherData,
  showTitle = true,
  userEmail,
}) => {
  // state
  const otherContactAPIStatus: boolean = useSelector(
    (state: RootState) => state.status.successStatusOtherContacts
  );

  const dispatch: Dispatch<any> = useDispatch();

  const propDetails: PropertyDetailModel = useSelector(
    (state: RootState) => state.order.propertyDetail
  );

  // react-hook-forms
  const otherContactMethods = useForm<FormOtherContact>({
    resolver: yupResolver(OtherContactSchema),
  });

  const {
    handleSubmit: handleSubmitOtherContact,
    reset,
    control,
    setValue,
  } = otherContactMethods;

  const w_mobileOtherContact = useWatch({
    control: control,
    name: "mobileOtherContact",
  });
  React.useEffect(() => {
    if (w_mobileOtherContact && w_mobileOtherContact.length > 0) {
      let FPN = formatPhoneNumber(w_mobileOtherContact);
      setValue("mobileOtherContact", FPN);
    }
  }, [w_mobileOtherContact]);

  // use-states
  const [selectedIntentValues, setSelectedIntentValues] = React.useState<any[]>(
    []
  );
  const [selectedEmailType, setSelectedEmailType] =
    React.useState<string>(null);
  const [rowsPerPage, setRowsPerPage] = React.useState<number>(5);
  const [otherContactsData, setOtherContactsData] = React.useState([]);
  const [pageDataOtherContacts, setPageDataOtherContacts] = React.useState({
    rowData: [],
    isLoading: false,
    totalPages: 0,
    totalRows: 0,
  });

  const [selectedContactId, setSelectedContactId] = React.useState<number>();
  // delete product  modal
  const [showDeleteOtherContactModal, setShowDeleteOtherContactModal] =
    React.useState(false);

  const toggleModalDeleteOtherContact = React.useCallback(() => {
    setShowDeleteOtherContactModal((v) => !v);
  }, []);

  const [currentPageOtherContacts, setCurrentPageOtherContacts] =
    React.useState<number | any>(1);
  const [showOtherContactFormModal, setShowOtherContactFormModal] =
    React.useState(false);
  const [otherContactFormType, setOtherContactFormType] = React.useState("");
  const [otherContactFormCurrentData, setOtherContactFormCurrentData] =
    React.useState<OtherContactsEdit>();

  const toggleModalOtherContactFormCreate = React.useCallback(() => {
    setShowOtherContactFormModal((v) => !v);
    setOtherContactFormType("create");
    reset();
    setSelectedIntentValues([]);
  }, []);
  const toggleModalOtherContactFormEdit = React.useCallback((currentUser) => {
    setSelectedEmailType(null);
    setShowOtherContactFormModal((v) => !v);
    setOtherContactFormType("edit");
    setOtherContactFormCurrentData(currentUser);
  }, []);

  const otherContactDelete = (contact_id: number) => {
    setSelectedContactId(contact_id);
    toggleModalDeleteOtherContact();
  };
  const deleteOtherContactHandler = async () => {
    await dispatch(deleteOtherContact(selectedContactId));
    fetchData();
    toggleModalDeleteOtherContact();
  };

  const handleRowSelect = (rowData) => {
    OtherContactService.setOtherContactPrimary(userId, rowData.contact_id).then(
      (response) => {
        fetchData();
        return Promise.resolve();
      },
      (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();

        // Handle error as needed
        console.error("Error setting primary", message);
      }
    );
  };
  const columnsOtherContacts = React.useMemo(
    () => [
      {
        Header: "Primary",
        accessor: "is_primary",
        Cell: ({ row }) => (
          <input
            type="radio"
            name="rowSelect"
            onChange={() => handleRowSelect(row.original)}
            checked={row.original.is_primary}
            disabled={row.original.is_primary}
          />
        ),
      },
      {
        Header: " id",
        accessor: "id",
        show: false,
      },
      {
        Header: "Contact ID",
        accessor: "contact_id",
        show: false,
      },

      {
        Header: "First Name",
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
        Header: "Mobile",
        accessor: "phone",
        flex: 1,
      },
      {
        Header: "Email Notification",
        accessor: "emailNotification",
        flex: 1,
      },
      {
        Header: "Edit/Delete",
        accessor: "actions",
        disableSortBy: true,
        Cell: (props) => {
          const rowIdx = props.row.values.id;
          const contact_id = props.row.values.contact_id;

          return (
            <div className="rl-table-icon">
              {props.row.values.email !== userEmail && (
                <span className="text-muted">
                  <ButtonGroup>
                    <CustomButton
                      icon={<PencilFill />}
                      // onClick={() =>
                      //   navigate(`/admin/manage-users/manage-user/${rowIdx}`)
                      // }
                      onClick={() =>
                        toggleModalOtherContactFormEdit(props.row.original)
                      }
                    ></CustomButton>

                    <CustomButton
                      icon={<X />}
                      className="pr-3 rl-delete-icon"
                      onClick={() => otherContactDelete(contact_id)}
                      //   onClick={() => toggleModalDeleteUser(rowIdx, "agent")}
                    ></CustomButton>
                  </ButtonGroup>
                </span>
              )}
            </div>
          );
        },
      },
    ],
    []
  );
  const formatRowDataOtherContacts = (rawData: any) => {
    if (!rawData) return [];

    const data = rawData.map((account) => {
      if (
        !account ||
        !account.contactEmail ||
        !account.contactEmail.contact ||
        !account.contactEmail.email
      )
        return null;

      const primaryPhone =
        account.contactEmail.contact.contactPhone[
          account.contactEmail.contact.contactPhone.length - 1
        ]?.phone_number;

      const formattedData = {
        id: account.customer_id,
        firstName: account.contactEmail.contact.first_name,
        lastName: account.contactEmail.contact.last_name,
        email: account.contactEmail.email,
        emailNotification: makeUpperCaseAfterCommas(
          removeUnderscore(account.email_intent)
        ),
        phone: formatPhoneNumber(primaryPhone),
        email_contact_id: account.contactEmail.id,
        contact_id: account.contactEmail.contact_id,
        customer_email_id: account.id,
        email_type: account.contactEmail.email_type,
        is_primary: account.contactEmail.contact.primary,
      };

      // Dispatch only if is_primary is true and it's a specific occasion
      if (formattedData.is_primary) {
        dispatch(
          addPropertyDetail({
            primary_contact_email: account.contactEmail.email,
            primary_contact_name: `${account.contactEmail.contact.first_name} ${account.contactEmail.contact.last_name}`,
            primary_contact_phone: formatPhoneNumber(primaryPhone),
            primary_contact_id: account.contactEmail.contact_id,
          })
        );
      }

      return formattedData;
    });

    const filteredData = data.filter(Boolean); // Remove null values
    setOtherContactsData(filteredData);
    return filteredData;
  };

  const fetchData = () => {
    let FormattedFilterObj = {};

    switch (userType) {
      case "Agent":
        FormattedFilterObj = { userId: userId };
        break;
      case "Brokerage":
        FormattedFilterObj = { brokerageId: userId };
        break;
      case "Title Company":
        FormattedFilterObj = { titleCompanyId: userId };
        break;
      default:
        break;
    }

    setPageDataOtherContacts((prevState) => ({
      ...prevState,
      rowData: [],
      isLoading: true,
    }));

    const paginationDetails: PaginationModel = {
      page: currentPageOtherContacts,
      limit: rowsPerPage,
    };
    const filterModel: FilterModel = {
      paginationDetails: paginationDetails,
      filterObj: FormattedFilterObj,
    };

    OtherContactService.getOtherContactList(filterModel).then(
      (response) => {
        setOtherContactsData(response.otherContactList);
        setPageDataOtherContacts({
          isLoading: false,
          rowData: formatRowDataOtherContacts(response.otherContactList),
          totalPages: response.paginationDetails.totalPages || 0,
          totalRows: response.paginationDetails.totalCount || 0,
        });

        // setFirstIndexOtherData(
        //   response &&
        //     response.otherContactList.length &&
        //     response.otherContactList[0]
        // );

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
  };

  React.useEffect(() => {
    fetchData();
  }, [
    currentPageOtherContacts,
    dispatch,
    userId,
    userType,
    userEmail,
    otherContactAPIStatus,
  ]);

  // edit view setValues
  React.useEffect(() => {
    if (otherContactFormType === "edit") {
      setValue("firstNameOtherContact", otherContactFormCurrentData.firstName);
      setValue("lastNameOtherContact", otherContactFormCurrentData.lastName);
      setValue("mobileOtherContact", otherContactFormCurrentData.phone);
      setValue("emailOtherContact", otherContactFormCurrentData.email);
      setValue(
        "email_type",
        otherContactFormCurrentData && otherContactFormCurrentData.email_type
      );
      const newArr = [];
      const emailIntent = otherContactFormCurrentData.emailNotification;
      const arr = emailIntent.split(",").filter((str) => str !== "");
      arr.map((item) => {
        newArr.push(addUnderscore(item));
      });
      setSelectedIntentValues(newArr);
      setValue("email_intent", newArr);
      setSelectedEmailType(otherContactFormCurrentData.email_type);
    } else {
      reset();
    }
  }, [otherContactFormType, otherContactFormCurrentData, selectedEmailType]);

  const onSubmitOtherContact = async (data: FormOtherContact) => {
    let otherContactData: FormOtherContact;
    let intentUpdate = data.email_intent && data.email_intent.join();
    otherContactData = {
      firstNameOtherContact: data.firstNameOtherContact,
      lastNameOtherContact: data.lastNameOtherContact,
      mobileOtherContact: numsOnly(data.mobileOtherContact),
      emailOtherContact: data.emailOtherContact,
      email_intent: intentUpdate,
      email_type: data.email_type,
    };
    switch (userType) {
      case "Agent":
        otherContactData.customer_id = userId;
        break;
      case "Brokerage":
        otherContactData.brokerage_id = userId;
        break;
      case "Title Company":
        otherContactData.title_company_id = userId;
        break;
    }

    if (otherContactFormType === "edit") {
      let contactIdOtherContact = await otherContactFormCurrentData.contact_id;
      let emailContactIdOtherContact =
        await otherContactFormCurrentData.email_contact_id;
      let cutomerEmailIdOtherContact =
        await otherContactFormCurrentData.customer_email_id;
      await dispatch(
        editOtherContactList(
          otherContactData,
          contactIdOtherContact,
          emailContactIdOtherContact,
          cutomerEmailIdOtherContact
        )
      );
    } else {
      await dispatch(addOtherContact(otherContactData));
      const paginationDetails: PaginationModel = {
        page: currentPageOtherContacts,
        limit: rowsPerPage,
      };
      const filterModel: FilterModel = {
        paginationDetails: paginationDetails,
        filterObj: {
          userId,
        },
      };
    }
    // await dispatch(getOtherContactList(filterModel))

    toggleModalOtherContactFormCreate();
    dispatch(toggleRequestStatusOtherContact());
  };

  return (
    <div>
      {showTitle && (
        <Title className="rl-table-title admin-subtitle">Other Contacts</Title>
      )}

      <Row className="rl-admin-table rl-custom-pagination">
        <Col className="mt-2 mb-3">
          <CustomTable
            columns={columnsOtherContacts}
            data={otherContactsData}
            isLoading={pageDataOtherContacts.isLoading}
            manualPagination={false}
            getSelectedPage={setCurrentPageOtherContacts}
            totalRows={pageDataOtherContacts.totalRows}
            rowsPerPage={rowsPerPage}
            currentPage={currentPageOtherContacts}
          />
        </Col>
      </Row>
      {showTitle && (
        <Row>
          <Col md={5} className="mb-0">
            <CustomButton
              className="rl-contact rl-btn-primary"
              onClick={toggleModalOtherContactFormCreate}
              // icon={<Plus />}
            >
              Add Other Contact
            </CustomButton>
          </Col>
        </Row>
      )}

      <CustomModal
        showConfirmCallToAction={true}
        show={showOtherContactFormModal}
        close={() => setShowOtherContactFormModal((v) => !v)}
        footer={false}
        header={true}
        size="md"
        className="rl-custom-modal rl-othercontact-modal"
      >
        <Modal.Body className="reset-password">
          {otherContactFormType === "edit" ? (
            <>
              {" "}
              <Title className="modal-title">Update Other Contact</Title>
            </>
          ) : (
            <>
              {" "}
              <Title className="modal-title">Create Other Contact</Title>
            </>
          )}
          <Form onSubmit={handleSubmitOtherContact(onSubmitOtherContact)}>
            <Row>
              <Col className="form-group rl-asterisk-input">
                <FormInputText
                  name="firstNameOtherContact"
                  control={control}
                  label="First Name"
                  // placeholder={otherContactFormCurrentData && (otherContactFormType === "edit" ?otherContactFormCurrentData.firstName:null)}
                />
              </Col>
              <Col className="form-group rl-asterisk-input">
                <FormInputText
                  name="lastNameOtherContact"
                  control={control}
                  label="Last Name"
                  placeholder="abc"
                />
              </Col>
            </Row>
            <Row>
              <Col className="form-group rl-asterisk-input">
                <FormInputText
                  name="mobileOtherContact"
                  control={control}
                  label="Contact Number"
                />
              </Col>
              <Col className="form-group rl-asterisk-input">
                <FormInputText
                  name="emailOtherContact"
                  control={control}
                  label="Email Address"
                />
              </Col>
            </Row>
            <Row className="mb-4">
              <Col className="form-group rl-indicator-dropdown rl-dropdown-content rl-dropdown-multilist rl-dropdown-option rl-select-noinput">
                <FormInputDropdown
                  placeholder="Assign Email Type"
                  name="email_type"
                  control={control}
                  label="Select Email Type"
                  options={notificationTypeOptions}
                  setValue={setValue}
                  // customOnChange={(e) => setValue("email_type", e.target.value)}
                  // defaultValue={"Primary"}
                  // selectecItems={"Primary"}
                />
              </Col>
            </Row>
            <Row className="rl-notification-list">
              {otherContactFormType === "edit" ? (
                <>
                  <h1 className="rl-title-content">
                    <span>Update Email notification</span>
                  </h1>
                  <Col className="form-group text-start rl-checkbox-block">
                    <FormInputMultiCheckbox
                      name="email_intent"
                      control={control}
                      options={intentTypeOptions}
                      setValue={setValue}
                      selectecItems={selectedIntentValues}
                    />
                  </Col>
                </>
              ) : (
                <>
                  {" "}
                  <h1 className="rl-title-content">
                    <span>Add Email notification</span>
                  </h1>
                  <Col className="form-group text-start rl-checkbox-block">
                    <FormInputMultiCheckbox
                      name="email_intent"
                      control={control}
                      options={intentTypeOptions}
                      setValue={setValue}
                      selectecItems={selectedIntentValues}
                    />
                  </Col>
                </>
              )}
            </Row>
            <Row>
              <Col className="mb-4 mt-4 rl-modal-btn">
                {otherContactFormType === "edit" ? (
                  <>
                    <CustomButton type="submit" className="mx-2 rl-btn-primary">
                      Update
                    </CustomButton>
                  </>
                ) : (
                  <>
                    <CustomButton type="submit" className="mx-2 rl-btn-primary">
                      Create
                    </CustomButton>
                  </>
                )}

                <CustomButton
                  className="mx-2 rl-btn-secondary"
                  onClick={() => setShowOtherContactFormModal((v) => !v)}
                >
                  Cancel
                </CustomButton>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
      </CustomModal>

      {/* delete confirmation */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showDeleteOtherContactModal}
        close={toggleModalDeleteOtherContact}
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
              <span>Are you sure you want to delete this contact?</span>
            </Row>
            <Row className="mb-4 mt-4 rl-modal-btn">
              <ButtonGroup className="my-1">
                <CustomButton
                  onClick={deleteOtherContactHandler}
                  className="btn btn-primary mx-2"
                >
                  Delete
                </CustomButton>
                <CustomButton
                  className="rl-btn-secondary btn btn-cancel mx-2"
                  onClick={toggleModalDeleteOtherContact}
                >
                  Cancel
                </CustomButton>
              </ButtonGroup>
            </Row>
          </form>
        </Modal.Body>
      </CustomModal>
    </div>
  );
};

export default OtherContactsList;
