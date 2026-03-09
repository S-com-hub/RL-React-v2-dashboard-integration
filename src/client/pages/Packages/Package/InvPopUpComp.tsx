import { TabContext, TabList, TabPanel } from '@mui/lab';
import { Box, Checkbox, FormControlLabel, Tab } from '@mui/material';
import ReusableTable from '../../../../shared/components/Table/CustomTableClient';
import { FormGroup } from 'react-bootstrap';
import { FormInputTextArea } from '../../../../shared/components/FormComponents/FormInputTextArea';
import React, { Dispatch, forwardRef, useEffect, useImperativeHandle, useMemo, useState } from 'react';
import AvatarCell from '../../../../shared/components/Table/Cell/AvatarCell';
import QuantityCell from '../../../../shared/components/Table/Cell/QuantityCell';
import InstockCell from '../../../../shared/components/Table/Cell/InstockCell';
import { InventoryItemModel } from '../../../../shared/model/InventoryItem';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../../redux/store';
import { FormInputRadio } from '../../../../shared/components/FormComponents/FormInputRadio';
import { commitMissingInventory, decrementLockboxCount, decrementRiderCount, decrementSignCount, incrementLockboxCount, incrementRiderCount, incrementSignCount, updateRiderPreference } from '../../../../redux/inst/inst.actions';
import { preferenceTypesOptions } from '../../../../constants/Consts';
import { selectLinkSubAccounts, selectUser } from '../../../../redux/user/user.selectors';
import { MissingInventoryList } from '../../../../redux/inst/missing-inventory';
import _ from 'lodash';
import CustomButton from '../../../../shared/components/Button/CustomButton';

interface InvPopUpCompProps {
    title: string;
    control?: any;
    name?: string;
    toggleModal?: (modalType: string) => void;
    showSave?: boolean;
    toggleModalErrors?: any;
    packageKey?: boolean;
    togglePopupArgs?: any;
    notShowSaveButton?: any;
}
const InvPopUpComp = forwardRef<any, InvPopUpCompProps>(({
    title,
    control,
    name,
    toggleModal,
    showSave,
    toggleModalErrors,
    packageKey,
    togglePopupArgs,
    notShowSaveButton,
}, ref) => {
    const dispatch: Dispatch<any> = useDispatch();
    const signList: InventoryItemModel[] = useSelector((state: RootState) => state.inst.signList);
    const lockboxList = useSelector((state: RootState) => state.inst.lockboxList);
    const riderList = useSelector((state: RootState) => state.inst.riderList);
    const selectedUser = useSelector(selectUser);
    const linkedSubAccountList = useSelector(selectLinkSubAccounts);
    const propOnBehalf = useSelector((state: RootState) => state.order.propertyDetail.prop_on_behalf);
    const propOnBehalfAccount = linkedSubAccountList.find((account: { id: any; }) => account.id === propOnBehalf);
    const rawMissingInventoryList = useSelector((state: RootState) => state.inst.missingInventoryList);

    const [signCustomerList, setSignCustomerList] = useState<InventoryItemModel[]>([]);
    const [signChildlist, setSignChildlist] = useState<InventoryItemModel[]>([]);
    const [signParentList, setSignParentList] = useState<InventoryItemModel[]>([]);
    const [lockboxCustomerList, setLockboxCustomerList] = useState<InventoryItemModel[]>([]);
    const [lockboxChildList, setLockboxChildList] = useState<InventoryItemModel[]>([]);
    const [lockboxParentList, setLockboxParentList] = useState<InventoryItemModel[]>([]);
    const [riderCustomerList, setRiderCustomerList] = useState<InventoryItemModel[]>([]);
    const [riderChildList, setRiderChildList] = useState<InventoryItemModel[]>([]);
    const [riderParentList, setRiderParentList] = useState<InventoryItemModel[]>([]);
    const [invItems, setInvItems] = React.useState([]);

    const [incrementValue, setIncrementValue] = React.useState<number>(0);

    const missingInventoryList = useMemo(() => new MissingInventoryList(rawMissingInventoryList), [rawMissingInventoryList]);
    const [missingInventoryState, setMissingInventoryState] = useState(missingInventoryList);

    useEffect(() => {
        if (!_.isEqual(missingInventoryList, missingInventoryState)) {
            setMissingInventoryState(missingInventoryList);
        }
    }, [missingInventoryList]);

    useEffect(() => {
        setSignCustomerList([]);
        setSignChildlist([]);
        setSignParentList([]);

        signList.forEach((data: any) => {
            if (data.label === 'customer') {
                setSignCustomerList((prevList: any) => [...prevList, data]);
            } else if (data.label === 'child') {
                if (data.customer_id === propOnBehalf) {
                    setSignChildlist((prevList: any) => [...prevList, data]);
                }
            } else {
                setSignParentList((prevList: any) => [...prevList, data]);
            }
        });
    }, [signList]);

    useEffect(() => {
        setRiderCustomerList([]);
        setRiderChildList([]);
        setRiderParentList([]);

        riderList.forEach((data: any) => {
            if (data.label === 'customer') {
                setRiderCustomerList((prevList: any) => [...prevList, data]);
            } else if (data.label === 'child') {
                if (data.customer_id === propOnBehalf) {
                    setRiderChildList((prevList: any) => [...prevList, data]);
                }
            } else {
                setRiderParentList((prevList: any) => [...prevList, data]);
            }
        });
    }, [riderList]);

    useEffect(() => {
        setLockboxCustomerList([]);
        setLockboxChildList([]);
        setLockboxParentList([]);

        lockboxList.forEach((data: any) => {
            if (data.label === 'customer') {
                setLockboxCustomerList((prevList: any) => [...prevList, data]);
            } else if (data.label === 'child') {
                if (data.customer_id === propOnBehalf) {
                    setLockboxChildList((prevList: any) => [...prevList, data]);
                }
            } else {
                setLockboxParentList((prevList: any) => [...prevList, data]);
            }
        });
    }, [lockboxList]);

    const performReverseAction = (item) => {
        const { id, type, action, actionFrom } = item;

        switch (action) {
            case "decrement":
                setIncrementValue((prev) => prev - 1);
                switch (actionFrom) {
                    case "sign":
                        dispatch(incrementSignCount(id, type));
                        break;
                    case "rider":
                        dispatch(incrementRiderCount(id, type));
                        break;
                    default:
                        dispatch(incrementLockboxCount(id, type));
                        break;
                }
                break;
            case "increment":
                setIncrementValue((prev) => prev + 1);
                switch (actionFrom) {
                    case "sign":
                        dispatch(decrementSignCount(id, type));
                        break;
                    case "rider":
                        dispatch(decrementRiderCount(id, type));
                        break;
                    default:
                        dispatch(decrementLockboxCount(id, type));
                        break;
                }
                break;
            default:
                break;
        }
    };

    const revertInvChange = async (title) => {
        await invItems.forEach((action) => {
            performReverseAction(action);
        });
        setInvItems([]);
        toggleModal(title.toLowerCase());
    };
    useImperativeHandle(ref, () => ({
        revertInvChange,
    }));

    const dataStateMap = {
        sign: signCustomerList,
        signparent: signParentList,
        signchild: signChildlist,
        rider: riderCustomerList,
        riderparent: riderParentList,
        riderchild: riderChildList,
        lockbox: lockboxCustomerList,
        lockboxparent: lockboxParentList,
        lockboxchild: lockboxChildList
    };

    const [value, setValue] = React.useState('1');
    const handleChange = (event: React.SyntheticEvent, newValue: string) => {
        setValue(newValue);
    };
    const handleInvItemsUpdate = (updatedInvItems) => {
        if (updatedInvItems.action === 'increment') {
          setIncrementValue((prev)=> {
            return prev + 1
          });
        } else if (updatedInvItems.action === 'decrement') {
          setIncrementValue((prev) => {
            return prev - 1
          });
        }
        setInvItems((prevInvItems) => [...prevInvItems, updatedInvItems]);
    };

    const getInvType = (title) => title.toLowerCase();
    const preferenceColumn = {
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

                        dispatch(updateRiderPreference(riderId, pref));
                    }}
                />
            </div>
        ),
    };

    const columnsCommon = React.useMemo(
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
                Header: "Image",
                accessor: "inventory_item_has_photo",
                Cell: AvatarCell,
            },
            {
                Header: "Description",
                accessor: "description",
                show: false
            },
            {
                Header: "Qty",
                accessor: "quantity",
                flex: 1,
                Cell: ({ value, row, column }) => (
                    <QuantityCell
                        postType={name}
                        value={value}
                        row={row}
                        column={column}
                        in_stock={row.original.in_stock}
                        onInvItemsUpdate={handleInvItemsUpdate}
                    />
                ),
            },
            {
                Header: "In Stock",
                accessor: "in_stock",
                show: true,
                Cell: InstockCell,
            },
        ],
        [signCustomerList, signParentList, signChildlist, riderCustomerList, riderParentList, riderChildList, lockboxCustomerList, lockboxParentList, lockboxChildList, name]
    );
    const commonColumnsWithoutQuantityInStock = columnsCommon.filter(
        (column) => column.accessor !== "quantity" && column.accessor !== "in_stock"
    );
    const columnsSign = [
        ...commonColumnsWithoutQuantityInStock,
        // widthColumn,
        ...columnsCommon.filter(
            (column) =>
                column.accessor === "quantity" || column.accessor === "in_stock"
        ),
    ];

    const columnsRider = [
        ...commonColumnsWithoutQuantityInStock,
        preferenceColumn,
        ...columnsCommon.filter(
            (column) =>
                column.accessor === "quantity" || column.accessor === "in_stock"
        ),
    ];

    const columnsLockbox = columnsCommon.map((column) => {
        if (column.accessor === "type") {
            // If the column is "Type", set show to true
            return {
                ...column,
                show: true,
            };
        } else {
            // Otherwise, keep the column as it is
            return column;
        }
    });

    const columnStateMap = {
        sign: columnsSign,
        rider: columnsRider,
        lockbox: columnsLockbox,
    };
    const TabPanelContent = ({ title, value, data, control }) => {
        return (
            <TabPanel value={value}>
                <ReusableTable
                    columns={columnStateMap[title.toLowerCase()]}
                    data={dataStateMap[data.toLowerCase()]}
                    rowsPerPage={4}
                    noDataMessage="No Inventory Available"
                />
                {!packageKey && <FormGroup className="rl-missing-inventory rl-rider-checkbox">
                    <FormControlLabel
                        control={<Checkbox
                            checked={MissingInventoryList.isMissing(missingInventoryState, getInvType(title))}
                            onChange={(e) => { setMissingInventoryState(MissingInventoryList.updateMissingInventory(missingInventoryState, getInvType(title), e.target.checked)) }}
                        />}
                        label={`${title} not shown?`}
                    />
                    {MissingInventoryList.isMissing(missingInventoryState, getInvType(title)) && (
                        <div className="mt-5">
                            <FormInputTextArea
                                maxLength={250}
                                name={`missing-inventory-${getInvType(title)}`}
                                control={control}
                                maxRows={3}
                                placeholder={`Add a description of the ${title}...`}
                                initialValue={(MissingInventoryList.getDescription(missingInventoryState, getInvType(title)))}
                                onBlur={(e) => { setMissingInventoryState(MissingInventoryList.updateMissingInventory(missingInventoryState, getInvType(title), true, e.target.value)) }}
                            />
                        </div>
                    )}
                </FormGroup>}
            </TabPanel>
        );
    };

    return (
        <div className="rl-reusable-table">
            <Box sx={{ width: '100%', typography: 'body1' }}>
                <TabContext value={value}>
                    <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                        <TabList onChange={handleChange} aria-label="lab API tabs example">
                            {[
                                { label: selectedUser.name, value: "1" },
                                { label: "Parent Account", value: "2", dataMap: title === 'Sign' ? 'signparent' : title === 'Lockbox' ? 'lockboxparent' : 'riderparent' },
                                { label: propOnBehalf ? propOnBehalfAccount.name : "Child Account", value: "3", dataMap: title === 'Sign' ? 'signchild' : title === 'Lockbox' ? 'lockboxchild' : 'riderchild' }
                            ].map((tab, index) => {
                                if (tab.value === "1") {
                                    return <Tab key={index} label={tab.label} value={tab.value} />;
                                } else {
                                    const showTab = !tab.dataMap || (dataStateMap[tab.dataMap] && dataStateMap[tab.dataMap].length > 0);
                                    return showTab ? (
                                        <Tab key={index} label={tab.label} value={tab.value} />
                                    ) : null;
                                }
                            })}
                        </TabList>
                    </Box>
                    {[
                        { title: selectedUser.name, value: "1" },
                        { title: "Parent Account", value: "2", dataMap: title === 'Sign' ? 'signparent' : title === 'Lockbox' ? 'lockboxparent' : 'riderparent' },
                        { title: propOnBehalf ? propOnBehalfAccount.name : "Child Account", value: "3", dataMap: title === 'Sign' ? 'signchild' : title === 'Lockbox' ? 'lockboxchild' : 'riderchild' }
                    ].map((tab, index) => (
                        <TabPanelContent
                            key={index}
                            title={title}
                            value={tab.value}
                            data={tab.dataMap ? tab.dataMap : title}
                            control={control}
                        />
                    ))}
                </TabContext>
            </Box>
            <div>
                <div className="mb-4 mt-5">
                    {(showSave || incrementValue > 0) ?
                      (<CustomButton
                        className="btn btn-primary rl-btn-primary mx-3"
                        onClick={() => {
                          {
                            !packageKey &&
                            dispatch(commitMissingInventory(missingInventoryState))
                          }
                          !packageKey && toggleModal(title.toLowerCase());
                          setInvItems([]);
                          packageKey && togglePopupArgs();
                          setIncrementValue(0);
                          { notShowSaveButton === 'CONTINUE WITHOUT LOCKBOX' && toggleModalErrors() }
                        }}
                    >
                        Save
                    </CustomButton>) : (
                        <CustomButton
                          className="rl-btn-primary mx-2"
                          onClick={togglePopupArgs}
                        >
                          {notShowSaveButton}
                        </CustomButton>
                    )}
                </div>
            </div>
        </div>
    )
})

export default InvPopUpComp
