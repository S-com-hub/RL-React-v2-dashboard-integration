import { Box, Button, Grid, Typography } from '@mui/material';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { MyInventoryItemList } from '../../../redux/myInventory/myInventory.actions';
import { niceName } from '../../../utils/Split';
import { CustomModal } from '../../../shared/components/Modal/CustomModal';
import { Modal } from 'react-bootstrap';
import InventoryService from '../../../api/inventory.service';
import { toast } from 'react-toastify';
import { itemsTypes, types } from '../../../constants/Consts';
import { getImageUrlByType, getUserId, processData } from '../../../utils/InventoryFormat';
import RecyclingIcon from '@mui/icons-material/Recycling';

export type ModalStateType = {
    modalPopUp: boolean;
    showModalTitle: string;
    inventoryItems: { listingId: number; inventoryId: number }[];
    actionType: string;
    itemType: string;
};

const Accordian = ({ title, items, isCollapsed, toggleCollapse, handleItemClick, account }) => {
    const dispatch = useDispatch<any>();
    const groupData = processData(items);
    const hasItems = items.some(item => item.item?.length > 0);
    const [modalState, setModalState] = useState<ModalStateType>({
        modalPopUp: false,
        showModalTitle: '',
        inventoryItems: [{ listingId: 0, inventoryId: 0 }],
        actionType: '',
        itemType: ''
    });
    const [successModal, setSuccessModal] = useState({
        open: false,
        message: ""
    });


    const modalAction = (title: string, inventoryItemList: any[], actionType = '', itemType = '') => {
        const inventoryItems = inventoryItemList?.map((item) => { return { inventoryId: item?.id, listingId: item?.listing?.id } });
        setModalState((prev) => ({
            ...prev,
            inventoryItems,
            actionType,
            itemType,
            modalPopUp: !prev.modalPopUp,
            showModalTitle: title
        }));
    };
    const toggleModal = () => {
        setModalState((prevState) => ({ ...prevState, modalPopUp: !prevState.modalPopUp }))
    }
    const handleSubmit = () => {
        InventoryService.recycleInventoryItems(modalState.inventoryItems, modalState.actionType, modalState.itemType)
            .then((response) => {
                const actionWord = response?.data?.data?.activeCount
                    ? `${response.data.data.activeCount} ${modalState.itemType} is scheduled for installation.
                    Please click View Details and choose another type, or cancel recycle/retrieve`
                    : modalState.actionType === "recycled"
                    ? `${modalState.itemType} successfully marked for recycling`
                    : `${modalState.itemType} successfully marked for retrieval`;
                setSuccessModal({
                    open: true,
                    message: actionWord
                });
                setModalState(prev => ({
                    ...prev,
                    modalPopUp: false,
                    actionType: '',
                    itemType: ''
                }));
                dispatch(MyInventoryItemList(getUserId()));
            }).catch((error) => {
                toast.error(error?.response?.data?.message);
            });
    };

    return (
        <div className="accordion mb-3 rocket-ListAccordion inventory" id="accordionExample">
            <div className="accordion-item">
                <h2 className="accordion-header" id="headingOne">
                    <button className="accordion-button btn btn-sm" type="button" onClick={toggleCollapse} aria-expanded={!isCollapsed} style={{ backgroundColor: '#e8f5ff' }}>
                        {title}
                    </button>
                </h2>
                <div className={`accordion-collapse ${isCollapsed ? 'collapse' : 'show'}`} aria-labelledby="headingOne" data-bs-parent="#accordionExample">
                    <div className="accordion-body">
                        {hasItems ? (
                            <>
                                {types.map((name) =>
                                    groupData[name] &&
                                    <Box className="grid-outer " key={name}>
                                        <Typography variant='h4'>{niceName(name)}</Typography>
                                        <Grid container spacing={2}>
                                            {groupData[name]?.map((item, index) => {
                                                let firstWord = item.data?.type?.split(' ')[0];
                                                if (firstWord == 'lockbox') {
                                                    firstWord = item.data?.type?.split(' ')[2];
                                                }
                                                const imageSource = getImageUrlByType(firstWord);
                                                return (
                                                    item?.item?.length > 0 && (
                                                        <Grid key={index} item xs={12} sm={6} md={4} className="mb-5 text-strat">
                                                            <Box className="mainbox-outer-inventory">
                                                                <div className="d-flex align-items-center justify-content-center">
                                                                    <div className="inventory-items-rl-list mr-3">
                                                                        <img
                                                                            src={item.data?.thumbUrl ? `${process.env.REACT_APP_AWS_IMAGE_URL_KEY}${item?.data?.thumbUrl}` : imageSource}
                                                                            alt="Not Found"
                                                                            onError={(e) => {
                                                                                const target = e.target as HTMLImageElement;
                                                                                target.onerror = null;
                                                                                target.src = imageSource;
                                                                            }}
                                                                            onClick={() => handleItemClick(item.data?.id, item.data?.type, account, imageSource)}
                                                                        />
                                                                        <div className='my-inventory-rl'>
                                                                            {item.data?.type}<br />
                                                                            {itemsTypes.includes(firstWord) && (
                                                                                <>
                                                                                    <div className="pending-wrapper">
                                                                                        {item.pendingRetrievalCount > 0 && (
                                                                                            <span className="pending-badge pending-retrieval">
                                                                                                Pending Retrieval ({item.pendingRetrievalCount})
                                                                                            </span>
                                                                                        )}

                                                                                        {item.pendingRecycledCount > 0 && (
                                                                                            <span className="pending-badge pending-recycle">
                                                                                                Pending Recycle ({item.pendingRecycledCount})
                                                                                            </span>
                                                                                        )}
                                                                                    </div>
                                                                                </>
                                                                            )}

                                                                            {<><br />{item.storageCount} In Storage  <br /> </>}
                                                                            {<>{item.assignedListing} Assigned to Listing(s)  <br /></>}
                                                                            {<>{item.installedCount} Installed on Listing(s)  <br /></>}
                                                                            {/*{itemsTypes.includes(firstWord) && (*/}
                                                                            {/*    <>*/}
                                                                            {/*        <span>{item?.recycledCount} Recycled</span> <br />*/}
                                                                            {/*        <span>{item?.pendingRetrievalCount} Retrieved by Customer</span> <br />*/}
                                                                            {/*    </>*/}
                                                                            {/*)}*/}
                                                                            {item.recycledCount > 0 && (<>{item.recycledCount} Recycled <br /></>)}
                                                                            {item.removedByAgentCount > 0 && (<>{item.removedByAgentCount} Removed by Agent(s)  <br /></>)}
                                                                            <hr />
                                                                            {<>{item.storageCount + item.assignedListing + item.installedCount + item?.recycledCount + item?.pendingRecycledCount + item?.pendingRetrievalCount + item.removedByAgentCount} Total </>}
                                                                        </div>
                                                                        {itemsTypes.includes(firstWord) && (
                                                                            <Grid container spacing={1} sx={{ mt: 2, px: 1 }} className="inventory-action-grid">
                                                                              {!item.hasScheduledItem && (item.storageCount > 0 || item.installedCount > 0) && (
                                                                                <>
                                                                                  <Grid item xs={12} sm={6}  >
                                                                                    <Button
                                                                                      variant="outlined"
                                                                                      color="success"
                                                                                      className="inventory-btn-action"
                                                                                      disabled={item.pendingRecycledCount || item.pendingRetrievalCount !== 0}
                                                                                      onClick={() =>
                                                                                        modalAction(
                                                                                          "Confirm you want us to Recycle all inventory selected",
                                                                                          item?.item,
                                                                                          "recycled",
                                                                                          item?.data?.type
                                                                                        )
                                                                                      }
                                                                                    >
                                                                                      <RecyclingIcon sx={{ mr: 1 }} />
                                                                                      Recycle
                                                                                    </Button>
                                                                                  </Grid>
                                                                                  <Grid item xs={6}>
                                                                                    <Button
                                                                                      variant="outlined"
                                                                                      color="error"
                                                                                      className="inventory-btn-action"
                                                                                      disabled={item.pendingRecycledCount || item.pendingRetrievalCount !== 0}
                                                                                      onClick={() =>
                                                                                        modalAction(
                                                                                          "All inventory selected will be pulled out of circulation and will be available upon notice from our team for the customer to pick up at our office",
                                                                                          item?.item,
                                                                                          "retrieve",
                                                                                          item?.data?.type
                                                                                        )
                                                                                      }
                                                                                    >
                                                                                      Customer will Retrieve
                                                                                    </Button>
                                                                                  </Grid>
                                                                                </>
                                                                              )}

                                                                                <Grid item xs={12}>
                                                                                    <Button
                                                                                        variant="contained"
                                                                                        color="inherit"
                                                                                        className="inventory-btn-action inventory-btn-contained"
                                                                                        onClick={() =>
                                                                                            handleItemClick(
                                                                                                item.data?.id,
                                                                                                item.data?.type,
                                                                                                account,
                                                                                                imageSource
                                                                                            )
                                                                                        }
                                                                                    >
                                                                                        View Details
                                                                                    </Button>
                                                                                </Grid>

                                                                            </Grid>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </Box>
                                                        </Grid>
                                                    )
                                                );
                                            })}
                                        </Grid>
                                    </Box>
                                )}
                                <CustomModal
                                    showConfirmCallToAction={true}
                                    show={modalState.modalPopUp}
                                    close={modalAction}
                                    footer={false}
                                    header={true}
                                    headerTitle=""
                                    size="md"
                                    className="rl-custom-modal"
                                >
                                    <Modal.Body >
                                        <Typography variant="h4" sx={{ m: 2 }}>
                                            {modalState.showModalTitle}
                                        </Typography>
                                        <Button variant="contained" size="large" sx={{ m: 2 }} onClick={toggleModal}>Cancel</Button>
                                        <Button variant="contained" size="large" sx={{ m: 2 }} onClick={handleSubmit}>
                                            Confirm
                                        </Button>
                                    </Modal.Body>
                                </CustomModal>
                                <CustomModal
                                    show={successModal.open}
                                    close={() => setSuccessModal({ open: false, message: "" })}
                                    footer={false}
                                    header={false}
                                    size="sm"
                                    className="success-modal"
                                >
                                    <Modal.Body className="success-modal-body">

                                        <div className="success-icon-container">
                                            <div className="success-circle">
                                                <span className="success-check"></span>
                                            </div>
                                        </div>

                                        <Typography variant="h4" className="success-title">
                                            Success!
                                        </Typography>

                                        <Typography className='success-message' >
                                            {successModal.message}
                                        </Typography>

                                        <Button
                                            variant="contained"
                                            className="success-ok-btn"
                                            onClick={() => setSuccessModal({ open: false, message: "" })}
                                        >
                                            OK
                                        </Button>
                                    </Modal.Body>
                                </CustomModal>

                            </>
                        ) : (
                            <div style={{ fontSize: '26px' }}>No inventory available</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Accordian;
