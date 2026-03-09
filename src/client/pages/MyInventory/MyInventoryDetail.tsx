import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../redux/store';
import { ImageUrls } from "../../../shared/enums/image-urls";
import CustomTable from '../../../shared/components/Table/CustomTable';
import React from 'react';
import { ButtonGroup, Col, Form, Modal, Row } from 'react-bootstrap';
import { niceDateSimple, timestampToYYMMDD } from '../../../utils/DateFormat';
import CustomButton from '../../../shared/components/Button/CustomButton';
import { PencilFill } from 'react-bootstrap-icons';
import { CustomModal } from '../../../shared/components/Modal/CustomModal';
import { TextField } from '@mui/material';
import InventoryService from '../../../api/inventory.service';
import { toast } from 'react-toastify';
import { MyInventoryItemList } from '../../../redux/myInventory/myInventory.actions';
import { getUserId } from '../../../utils/InventoryFormat';
import AddIcon from '@mui/icons-material/Add';

type CodeType = 'cbs_code' | 'shackle_code';
interface EditCodeModalState {
    show: boolean;
    itemId: number | null;
    codeType: CodeType | null;
    currentValue: string;
}

function getImageUrlByType(row: any, inventoryType: string | number, img: string) {
    let type: string;

    if (typeof inventoryType === 'string' && inventoryType.startsWith('lockbox')) {
        type = row?.lockbox?.type;
    } else if (inventoryType === 'post') {
        type = row?.post?.post_type?.description;
    } else {
        type = 'other';
    }
    return type === 'other' ? img : ImageUrls[type] || ImageUrls.regular;
}

function MyInventoryDetail({ id, img, account }) {
    const inventoryList: any = useSelector(
        (state: RootState) => state.inventory.inventoryItemList.mainAccount
    );
    const inventoryListChild: any = useSelector(
        (state: RootState) => state.inventory.inventoryItemList.childAccount.data
    );
    const dispatch = useDispatch<any>();
    const [page, setPage] = React.useState(1);
    const rowsPerPage = 10;

    const [editCodeModal, setEditCodeModal] = React.useState<EditCodeModalState>({
        show: false,
        itemId: null,
        codeType: null,
        currentValue: ''
    });
    const [codeInputValue, setCodeInputValue] = React.useState('');

    const handleEditCode = (itemId: number, codeType: CodeType, currentValue: string) => {
        setEditCodeModal({
            show: true,
            itemId,
            codeType,
            currentValue
        });
        setCodeInputValue(currentValue || '');
    };

    const closeEditCodeModal = () => {
        setEditCodeModal({
            show: false,
            itemId: null,
            codeType: null,
            currentValue: ''
        });
        setCodeInputValue('');
    };

    const handleSaveCode = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const { itemId, codeType } = editCodeModal;
        try {
            await InventoryService.updateLockboxCode({ itemId, codeType, newCode: codeInputValue });
            await dispatch(MyInventoryItemList(getUserId()));
            toast.success(`${codeType} updated successfully`);
            closeEditCodeModal();
        } catch (error) {
            const message =
                (error.response && error.response.data && error.response.data.message) ||
                error.message ||
                error.toString();
            toast.error(message, { autoClose: false });
        }
    };
    const getModalTitle = () => {
        if (editCodeModal.codeType === 'cbs_code') {
            return 'Update CBS Code';
        }
        if (editCodeModal.codeType === 'shackle_code') {
            return 'Update Shackle Code';
        }
        return 'Update Code';
    };

    const getCodeLabel = () => {
        if (editCodeModal.codeType === 'cbs_code') {
            return 'CBS Code';
        }
        if (editCodeModal.codeType === 'shackle_code') {
            return 'Shackle Code';
        }
        return 'Code';
    };

    let selectedItem: any = [];
    if (account === 'mainAccount') {
        const foundItems = inventoryList && inventoryList?.find((item: any) => item?.data?.id === id);
        selectedItem.push(foundItems);

    } else {
        inventoryListChild.forEach((items) => {
            const foundItems = items.filter((item) => item?.data?.id === id);
            if (foundItems.length > 0) {
                selectedItem.push(...foundItems);
            }
        });
    }
    const addEditButton = (
        itemId: number,
        code: string,
        codeType: CodeType
    ) => {
        const IconComponent = code ? <PencilFill /> : <AddIcon className="add-icon-large"/>;
        return (
            <div className="rl-table-icon">
                {code}
                <span className="text-muted">
                    <ButtonGroup>
                        <CustomButton
                            icon={IconComponent}
                            onClick={() =>
                                handleEditCode(itemId, codeType, code)
                            }
                        />
                    </ButtonGroup>
                </span>
            </div>
        );
    };
    const isLockbox = selectedItem?.[0]?.data?.type?.startsWith("lockbox");
    const inventoryColumns = React.useMemo(
        () => [
            {
                Header: "Image",
                accessor: "image",
                Cell: ({ row }) => {
                    const item = row.original;
                    const parent = selectedItem[0].data;
                    const imgSrc = parent.thumbUrl
                        ? `${process.env.REACT_APP_AWS_IMAGE_URL_KEY}${parent.thumbUrl}`
                        : getImageUrlByType(item, parent.type, img);

                    return (
                        <img
                            className="rl-inventoryDetail-img"
                            src={imgSrc}
                            alt="Not Found"
                            onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.onerror = null;
                                target.src = getImageUrlByType(item, item.type, img);
                            }}
                        />
                    );
                }
            },
            isLockbox && {
                Header: "Serial Number",
                accessor: "serialNumber",
                Cell: ({ row }) => row.original?.lockbox?.serial_number,
            },
            isLockbox && {
                Header: "CBS Code",
                accessor: "cbs_code",
                Cell: ({ row }) => addEditButton(row.original?.id, row.original?.lockbox?.cbs_code, 'cbs_code')
            },
            isLockbox && {
                Header: "Shackle Code",
                accessor: "shackle_code",
                Cell: ({ row }) => addEditButton(row.original?.id, row.original?.lockbox?.shackle_code, 'shackle_code')
            },
            {
                Header: "Location",
                accessor: "location",
                flex: 1,
                Cell: ({ row }) => {
                    const item = row.original;
                    const stage = item?.latest_stage?.stage;
                    const itemRemoved = item?.storageLocation?.id === 9;
                    const activeAppt = item.appointment?.appointmentServiceStatus?.status === "active"

                    let locationUI;

                    if (itemRemoved && item?.removed_date) {
                        locationUI = (
                            <div>
                                Removed by Agent on {niceDateSimple(timestampToYYMMDD(item?.removed_date))}
                            </div>
                        );
                    }
                    else if (Object.keys(item.listing || {}).length > 0) {
                        locationUI = (
                            <div>
                                Installed At: {item.listing.address} {item.listing.city},{" "}
                                {item.listing.state} {item.listing.zip_code}
                            </div>
                        );
                    } else if (activeAppt) {
                        locationUI = (
                            <div>
                                Assigned to: {item.assigned_listing}
                                <br />
                                Scheduled for Install on: {niceDateSimple(item?.appointment?.scheduled_date)}
                            </div>
                        );
                    }
                    else if (item.assigned_listing) {
                        locationUI = (
                            <div>
                                Assigned to: {item.assigned_listing}
                                <br />
                                Work Order Status:&nbsp;
                                {item.assigned_listing_status.replace("_", " ").toUpperCase()}
                            </div>
                        );
                    } else if ([9, 14, 15, 16].includes(item.storageLocation?.id)) {
                        locationUI = (<div>{item.storageLocation?.name}</div>)
                    }
                    else {
                        locationUI = (
                            <div>
                                In Storage. Location: {item.storageLocation?.name}
                            </div>
                        );
                    }

                    return (
                        <div>
                            {locationUI}
                            {stage === "pending_retrieval" && (
                                <div style={{ color: "red", marginTop: "5px" }}>
                                    Pending Customer Retrieval
                                </div>
                            )}

                            {stage === "pending_recycle" && (
                                <div style={{ color: "red", marginTop: "5px" }}>
                                    Pending Recycle
                                </div>
                            )}
                        </div>
                    );
                },

            },
            {
                Header: "Barcode Number",
                accessor: "barcode_number",
            },
            {
                Header: "Stage",
                accessor: "latest_stage",
                show: false,

                Cell: ({ row }) => {
                    const stage = row.original?.latest_stage?.stage;

                    if (stage === "pending_retrieval") {
                        return (
                            <span style={{ color: "red" }}>
                                Pending Customer Retrieval
                            </span>
                        );
                    }

                    if (stage === "pending_recycle") {
                        return (
                            <span style={{ color: "red" }}>
                                Pending Recycle
                            </span>
                        );
                    }

                    return null;
                },
            }
        ].filter(Boolean),
        [selectedItem, img]
    );

    const tableData = selectedItem?.[0]?.item || [];
    const totalPages = Math.max(1, Math.ceil(tableData.length / rowsPerPage));
    React.useEffect(() => {
        if (page > totalPages) {
            setPage(totalPages);
        }
    }, [page, totalPages]);
    const paginatedData = React.useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        return tableData.slice(start, end);
    }, [tableData, page, rowsPerPage]);

    return (
        <>
            <Row className="rl-admin-table rl-custom-pagination">
                <Col className="mt-2 mb-5">
                    <CustomTable
                        columns={inventoryColumns}
                        data={paginatedData}
                        isLoading={false}
                        manualPagination={false}
                        rowsPerPage={rowsPerPage}
                        currentPage={page}
                        totalRows={tableData.length}
                        getSelectedPage={(p) => setPage(p)}
                    />
                </Col>
            </Row>
            <CustomModal
                showConfirmCallToAction={false}
                show={editCodeModal.show}
                close={closeEditCodeModal}
                header={true}
                headerTitle={getModalTitle()}
                size={"md"}
                className="rl-custom-modal"
            >
                <Modal.Body>
                    <form onSubmit={handleSaveCode}>
                        <Row>
                            <Col >
                                <TextField
                                    required
                                    label={getCodeLabel()}
                                    value={codeInputValue}
                                    onChange={(e) => setCodeInputValue(e.target.value)}
                                    placeholder={`Enter ${getCodeLabel()}`}
                                />
                            </Col>
                        </Row>
                        <CustomButton
                            className='m-3'
                            type='submit'
                        >
                            Save
                        </CustomButton>
                    </form>
                </Modal.Body>
            </CustomModal >
        </>
    )
}
export default MyInventoryDetail
