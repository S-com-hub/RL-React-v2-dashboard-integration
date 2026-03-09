import React, { Dispatch, useEffect, useState } from "react";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../../redux/store";
// modals
import { InventoryItemModel } from "../../../../shared/model/InventoryItem";
import { CustomModal } from "../../../../shared/components/Modal/CustomModal";
import ReusableTable from "../../../../shared/components/Table/CustomTableClient";
import { FormControlLabel, Checkbox, TextField } from "@mui/material";
import { ButtonGroup, Col, Form, FormGroup, Modal, Row } from "react-bootstrap";
import CustomButton from "../../../../shared/components/Button/CustomButton";
import { Dash, Plus, PlusCircle } from "react-bootstrap-icons";
import AvatarCell from "../../../../shared/components/Table/Cell/AvatarCell";
import { FormInputRadio } from "../../../../shared/components/FormComponents/FormInputRadio";
import { preferenceTypesOptions } from "../../../../constants/Consts";
import { useFormContext } from "react-hook-form";
import {
    decrementRentalRiderCount,
    incrementRentalRiderCount, updateRentalRiderPreference, updateRiderPreference,
} from "../../../../redux/inst/inst.actions";
import { accumulateRentalRiderQuantity } from "../../../../utils/InventoryFormat";
import { convertToPlural } from "../../../../utils/TextFormat";
import { toast } from "react-toastify";

interface RentalRiderProps {
    name?: string;
    checkedStatus?: boolean;
    setValue?: any;
    hasInstQty?: any;
}

const RentalRider: React.FunctionComponent<RentalRiderProps> = ({
    name,
    checkedStatus,
    hasInstQty
}) => {
    const dispatch: Dispatch<any> = useDispatch();

    const rentalRiderList: InventoryItemModel[] = useSelector(
        (state: RootState) => state.inst.rentalRiderList
    );

    const methods = useFormContext();
    const { control, setValue } = methods;
    // upload logo
    const [showRentalRiderModal, setShowRentalRiderModal] = React.useState(false);
    const toggleModalRentalRider = React.useCallback(() => {
        const showWarning = rentalRiderList.every((item) => {
            if (item?.quantity > 0) {
                return item.hasOwnProperty("preference");
            }
            return true;
        });
        if (showWarning) {
            setShowRentalRiderModal((v) => !v);
        } else {
            toast.warning('Please choose placement of Rental Rider - above or below sign');
        }
    }, [rentalRiderList]);

    const [inputValue, setInputValue] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [filteredOptions, setFilteredOptions] = useState(rentalRiderList);
    let timeoutId = null;

    const [invitems, setInvitems] = React.useState<any>([]);
    const title = "Rental Rider";

    const handleIncrement = (value) => {
        dispatch(incrementRentalRiderCount(value));
        setInvitems((prevItems) => [...prevItems, { value, action: "increment" }]);
    };

    const handleDecrement = (value) => {
        dispatch(decrementRentalRiderCount(value));
        setInvitems((prevItems) => prevItems.filter((item) => item !== value));
    };

    const handleOnRevert = async () => {
        setInputValue('');
        //setFilteredOptions(rentalRiderList);

        await invitems.forEach((item) => {
            const { value, action } = item;
            if (action === "increment") {
                dispatch(decrementRentalRiderCount(value));
            } else if (action === "decrement") {
                dispatch(incrementRentalRiderCount(value));
            }
        });

        // Clear the invitems array after reverting
        setInvitems([]);
        toggleModalRentalRider();
    };

    useEffect(() => {
        // Filter options whenever rentalRiderList changes
        const filtered = rentalRiderList.filter(rider =>
            rider.description.toLowerCase().includes(inputValue.toLowerCase()) &&
            (rider.in_stock > 0 || rider.quantity > 0)
        );
        setFilteredOptions(filtered);
    }, [rentalRiderList, inputValue]);

    const columns = React.useMemo(
        () => [
            {
                Header: "ID",
                accessor: "id",
                show: false,
            },
            {
                Header: "Customer ID",
                accessor: "customer_id",
                show: false,
            },
            {
                Header: "Type ID",
                accessor: "type_id",
                show: false,
            },
            {
                Header: "Type",
                accessor: "type",
                show: false,
            },
            {
                Header: "Image ",
                accessor: "inventory_item_has_photo",
                Cell: AvatarCell,
            },
            {
                Header: "Description",
                accessor: "description",
                show: false
            },
            {
                Header: "Preference",
                accessor: "preference",
                Cell: (props) => (
                    <div>
                        <FormInputRadio
                            name={`name.${props.cell.row.index}`}
                            row={false}
                            control={control}
                            options={preferenceTypesOptions}
                            onChange={(e) => {
                                let pref = e.target.value;
                                let riderId = props.row.allCells[0].value

                                dispatch(updateRentalRiderPreference(riderId, pref));
                            }}
                        />
                    </div>
                ),
            },
            {
                Header: "Qty",
                accessor: "quantity",
                flex: 1,
                Cell: ({ value, row, column }) => (
                    <div className="counter-option install-counter-option">
                        <span className="rl-counter">
                            <Plus
                                className="mx-2"
                                onClick={(event) => {
                                    handleIncrement(row.values.id);
                                }}
                                style={{ display: "block" }}
                            />
                            <TextField
                                value={row.values.quantity}
                                // onChange={onChange}
                                // onKeyPress={handleUserKeyPress}
                                id="quantity"
                            />
                            <Dash
                                onClick={(event) => {
                                    handleDecrement(row.values.id);
                                }}
                                className="mx-2"
                                style={{ display: "block" }}
                            />
                        </span>
                    </div>
                ),
            },
            {
                Header: "In Stock",
                accessor: "in_stock",
                show: true,
                Cell: ({ value, row, column }) => (
                    <div className="counter-option install-instock">
                        <TextField value={value} id="in_stock" />
                    </div>
                ),
            },
        ],
        [rentalRiderList]
    );

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setInputValue(value);

        clearTimeout(timeoutId);

        timeoutId = setTimeout(() => {
            const filtered = rentalRiderList.filter(rider =>
                rider.description.toLowerCase().includes(value.toLowerCase())
            );
            setFilteredOptions(filtered);
        }, 500);
    }

    return (
        <div>
            {/*Button to activate modal*/}
            <ButtonGroup>
                <CustomButton
                    className={`${hasInstQty === 1 ? "install-btn" : "install-btn-danger"}`}
                    icon={<PlusCircle />}
                    onClick={toggleModalRentalRider}
                    disabled={!checkedStatus}
                >
                    <span className="rl-installation-radio">
                        {" "}
                        {accumulateRentalRiderQuantity(rentalRiderList) > 0 &&
                            accumulateRentalRiderQuantity(rentalRiderList)}{" "}
                        {accumulateRentalRiderQuantity(rentalRiderList) > 1
                            ? convertToPlural(title)
                            : title}
                    </span>
                </CustomButton>
            </ButtonGroup>

            {/* Modal */}
            <CustomModal
                showConfirmCallToAction={true}
                show={showRentalRiderModal}
                close={() => {
                    handleOnRevert();
                }}
                footer={false}
                header={true}
                headerTitle="RENTAL RIDERS"
                size={"md"}
                className="reset-password reset-pwd-modal rl-custom-modal"
            >
                {/* Modal content */}
                <Modal.Body>
                    <input
                        type="text"
                        value={inputValue}
                        className="rental-rider-search-input"
                        onChange={handleSearchChange}
                        onFocus={() => setIsOpen(true)}
                        onBlur={() => setIsOpen(false)}
                        placeholder={"Search Rental Riders"}
                    />
                    <Form>
                        <div>
                            <div className="rl-reusable-table">
                                <ReusableTable
                                    columns={columns}
                                    data={filteredOptions}
                                    rowsPerPage={5}
                                />
                            </div>
                            {rentalRiderList.length > 0 && (
                                <>
                                    {/* <FormGroup className="rl-rider-checkbox">
                    <FormControlLabel
                      control={<Checkbox defaultChecked={false} />}
                      label="Call me to schedule an inventory pick-up"
                    />
                  </FormGroup> */}

                                    <div className="mb-4 mt-5">
                                        <CustomButton
                                            className="btn btn-primary rl-btn-primary mx-3"
                                            onClick={() => {
                                                toggleModalRentalRider();
                                                setInvitems([]);
                                            }}
                                        >
                                            Save
                                        </CustomButton>
                                        <CustomButton
                                            className="btn btn-secondary rl-btn-secondary"
                                            onClick={() => {
                                                handleOnRevert();
                                            }}
                                        >
                                            Cancel
                                        </CustomButton>
                                    </div>
                                </>
                            )}
                        </div>
                    </Form>
                </Modal.Body>
            </CustomModal>
        </div>
    );
};

export default RentalRider;
