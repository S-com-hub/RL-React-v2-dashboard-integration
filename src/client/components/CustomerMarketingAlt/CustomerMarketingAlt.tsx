import React, { Dispatch, useEffect, useState } from 'react';
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import CustomTable from "../../../shared/components/Table/CustomTable";
import { ButtonGroup, Col, Form, Row } from "react-bootstrap";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { PencilFill, XCircleFill } from "react-bootstrap-icons";
import ImageUpload from "../../../shared/components/ImageUpload/ImageUpload";
import { TextField } from "@mui/material";
import UserService from "../../../api/user.service";
import { useDispatch, useSelector } from "react-redux";
import { getUserByToken } from "../../../redux/user/user.actions";
import Avatar from "../../../shared/components/Avatar/Avatar";
import { invImageURL } from "../../../utils/TextFormat";
import { RootState } from '../../../redux/store';

const CustomerMarketingAlts = ({
  initialAlts,
  onSave,
  onDelete,
  setContact = null,
  setPrimaryUser = (p0: () => boolean) => { },
  setValue = (a: string, b: string) => { },
}) => {
  const dispatch: Dispatch<any> = useDispatch();
  const [modalOpen, setModalOpen] = useState(false);
  const [customerAlts, setCustomerAlts] = useState(initialAlts || []);
  const userFromState = useSelector((state: RootState) => state.order.CustomerDetailList.customer);
  const [editingAlt, setEditingAlt] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [modalMode, setModalMode] = useState("view");
  const [altToDelete, setAltToDelete] = useState(null);
  const [showModalHeadshotImageUpload, setShowModalHeadshotImageUpload] =
    React.useState(false);
  const [headshotData, setHeadshotData] = React.useState(
    "https://rocket-staging.s3.us-west-1.amazonaws.com/20138f450cc809a82889b0c04cead9f9.png"
  );
  const [createData, setCreateData] = React.useState({
    name: '', phone: '', email: '', photo_filename: ''
  });
  const [editData, setEditData] = React.useState({
    name: '', phone: '', email: '', photo_filename: '', id: null, website_url: '', license_number: ''
  });
  useEffect(() => {
    setCustomerAlts(initialAlts);
  }, [initialAlts]);
  const handleCreateChange = (e) => {
    const { name, value } = e.target;
    setCreateData((prev) => ({ ...prev, [name]: value }));
  }

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    await UserService.addCustomerMarketingAlt(createData)
      .then(response => {
        setCustomerAlts((prevItems) => [...prevItems, response.data.data]);
        setModalMode('view');
        setCreateData({ name: '', phone: '', email: '', photo_filename: '' });
        dispatch(getUserByToken());
        setPrimaryUser(() => true)
      }).catch((e) => console.error(e));
  }

  const handleAddAlt = () => {
    setEditingAlt({ name: '', email: '', phone: '', imageUrl: '' });
    setModalOpen(true);
  };

  const handleEditAlt = (id) => {
    const alt = customerAlts.find((alt) => alt.id === id);
    setEditData(alt);
    setEditingAlt(customerAlts.find((alt) => alt.id === id));
    setModalMode('edit');
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
  }

  const handleEditSubmit = (e) => {
    e.preventDefault();

    UserService.updateCustomerMarketingAlt(editData.id, editData)
      .then((response) => {
        const updatedData = response.data.data;
        setCustomerAlts((prev) => prev.map((alt) =>
          alt.id === editData.id ? { ...alt, ...updatedData } : alt
        ));
        dispatch(getUserByToken());
        setEditData({ id: null, name: '', email: '', phone: '', photo_filename: '', website_url: '', license_number: '' });
        setModalMode('view');
        setPrimaryUser(() => true)
      }).catch((e) => console.error(e))
  }

  const handleDeleteConfirm = (id) => {
    const alt = customerAlts.find((alt) => alt.id === id);
    setAltToDelete(alt);
    setModalMode('delete');
  }
  const handleDeleteAlt = (e) => {
    e.preventDefault();

    UserService.deleteCustomerMarketingAlt(altToDelete.id)
      .then((response) => {
        setCustomerAlts(customerAlts.filter((alt) => alt.id !== altToDelete.id));
        setAltToDelete(null);
        setModalMode('view');
        dispatch(getUserByToken());
        setPrimaryUser(() => false)
        setValue("marketing_alt", "")
        setValue("marketing_alt_secondary", "")
        setContact({
          name: userFromState?.name,
          email: userFromState?.email,
          phone: userFromState?.phone,
          website_url: userFromState?.website_url,
          license_number: userFromState?.license_number,
          photo_filename: userFromState?.photo_filename,
          logo_filename: userFromState?.logo_filename
        })
      }).catch((e) => console.error(e));
  };

  const columns = [
    {
      Header: 'Id',
      accessor: 'id',
      show: false
    },
    {
      Header: " Name",
      accessor: "name",
      // flex: 1,
    },
    {
      Header: "Phone",
      accessor: "phone",
      // flex: 1,
    },
    {
      Header: "Email",
      accessor: "email",
      // flex: 1,
    },
    {
      Header: "Website",
      accessor: "website_url"
    },
    {
      Header: "License #",
      accessor: "license_number"
    },
    {
      Header: 'Photo',
      accessor: 'photo_filename',
      disableSortBy: true,
      Cell: (props) => {
        const rowVals = props?.row?.values;
        const s3Bucket = "https://listerimages.s3.amazonaws.com/photos";
        const imageUrl = rowVals?.photo_filename ? s3Bucket + rowVals?.photo_filename?.slice(1) : "";
        return (
          <div>
            <img src={imageUrl} alt="agent-image" width={`120px`} />
          </div>
        )
      }
    },
    {
      Header: "Edit",
      accessor: "actions",
      disableSortBy: true,
      Cell: (props) => {
        const rowIdx = props.row.values;
        return (
          <div className="">
            <span className="text-muted">
              <ButtonGroup>
                <CustomButton
                  icon={<PencilFill />}
                  onClick={() => handleEditAlt(rowIdx.id)}
                ></CustomButton>
                <CustomButton
                  icon={<XCircleFill />}
                  onClick={() => handleDeleteConfirm(rowIdx.id)}
                  variant={`danger`}
                >
                </CustomButton>
              </ButtonGroup>
            </span>
          </div>
        );
      },
    },
  ];

  const headshotUpload = (headShotURL: string) => {
    setHeadshotData(headShotURL);
    toggleModalHeadShot();
  };
  const toggleModalHeadShot = React.useCallback(() => {
    setShowModalHeadshotImageUpload((v) => !v);
  }, []);

  return (
    <div className={`d-inline`}>
      <button className={`btn btn-outline-primary p-1 d-inline`} onClick={handleAddAlt}>Add New</button>

      {modalOpen && (
        <CustomModal
          show={modalOpen}
          footer={false}
          header={true}
          className="rl-custom-modal manage-alts-modal"
          headerTitle={`Manage Marketing Alternatives`}
          size={`lg`}
          close={() => {
            setModalOpen(false);
          }}
        >
          <h2>
            {/*{editingAlt?.index !== undefined ? 'Edit' : 'Add'} Customer Marketing Alt*/}
            {modalMode == 'view' && (
              <button className={`float-end btn btn-outline-primary me-2`} onClick={() => {
                setModalMode('create');
              }}>
                Add Marketing Information
              </button>
            )}
          </h2>
          {modalMode == 'view' && (
            <CustomTable columns={columns} data={customerAlts} isLoading={false} manualPagination={false} />
          )}

          {modalMode == 'edit' && (
            <Form className={'form m-3'} autoComplete={'off'} onSubmit={handleEditSubmit}>
              <Row>
                <Col md={4}>
                  <TextField
                    label="Name"
                    type="text"
                    name={'name'}
                    value={editData.name}
                    onChange={handleEditChange}
                    className="roc-mui mb-4 input"
                  />

                  <TextField
                    label={'Email'}
                    type="email"
                    name={'email'}
                    value={editData.email}
                    onChange={handleEditChange}
                    className="roc-mui mb-4 input"
                  />

                  <TextField
                    label={'Phone'}
                    type="tel"
                    name={'phone'}
                    value={editData.phone}
                    onChange={handleEditChange}
                    className="roc-mui mb-4 input"
                  />

                  <TextField
                    label={'Website'}
                    type="text"
                    name={'website_url'}
                    value={editData.website_url}
                    onChange={handleEditChange}
                    className="roc-mui mb-4 input"
                  />

                  <TextField
                    label={'License #'}
                    type="text"
                    name={'license_number'}
                    value={editData.license_number}
                    onChange={handleEditChange}
                    className="roc-mui mb-4 input"
                  />
                </Col>

                <Col md={6}>
                  <Avatar image={invImageURL(editData.photo_filename)} name={""}></Avatar>
                  <ImageUpload
                    type={'marketing_alt'}
                    previewImage={false}
                    getImageURL={(url) => {
                      setEditData((prev) => ({ ...prev, photo_filename: url }));
                    }}
                  />
                </Col>
              </Row>
              <div className={`p-3 text-end`}>
                <CustomButton className={`btn`} variant={'outline-secondary'} type="button"
                  onClick={() => setModalMode('view')}>
                  Cancel
                </CustomButton>
                <button className={`btn btn-primary`} type="submit" onClick={handleEditSubmit}>Save</button>
              </div>
            </Form>
          )}

          {modalMode == "delete" && (
            <Form className={'form m-3'} autoComplete="off" onSubmit={handleDeleteAlt}>
              <div className={'text-center'}>
                <div>
                  Please confirm you would like to delete the marketing information for {altToDelete.name}.
                </div>

                <CustomButton className={`btn`} variant={'outline-secondary'}
                  onClick={() => setModalMode('view')}>Cancel</CustomButton>
                <CustomButton className={'btn btn-danger'} type={'submit'}>Delete</CustomButton>
              </div>
            </Form>
          )}

          {modalMode == 'create' && (
            <Form className="form m-3" autoComplete="off" onSubmit={handleCreateSubmit}>
              <Row>
                <Col md={4}>
                  <TextField label={'Name'} name={`name`} type="text" onChange={handleCreateChange}
                    className="roc-mui mb-4 input" />
                  <TextField label={'Email'} name={'email'} type="text" onChange={handleCreateChange}
                    className="roc-mui mb-4 input" />
                  <TextField label={'Phone'} name={`phone`} type="text" onChange={handleCreateChange}
                    className="roc-mui mb-4 input" />
                  <TextField label={'Website'} name={`website_url`} type="text" onChange={handleCreateChange}
                    className="roc-mui mb-4 input" />
                  <TextField label={'License #'} name={`license_number`} type="text" onChange={handleCreateChange}
                    className="roc-mui mb-4 input" />
                </Col>
                <Col md={6}>
                  <Avatar image={invImageURL(createData.photo_filename)} name={""}></Avatar>
                  <ImageUpload
                    type={'marketing_alt'}
                    previewImage={false}
                    getImageURL={(url) => {
                      setCreateData((prev) => ({ ...prev, photo_filename: url }));
                    }}
                  />
                </Col>
              </Row>
              <div className={'text-end'}>
                <CustomButton className={`btn`} variant={'outline-secondary'}
                  onClick={() => setModalMode('view')}>Cancel</CustomButton>
                <CustomButton className={`btn btn-primary`} type={`submit`}>Save</CustomButton>
              </div>
            </Form>
          )}
        </CustomModal>
      )}
    </div>
  );
};

export default CustomerMarketingAlts;
