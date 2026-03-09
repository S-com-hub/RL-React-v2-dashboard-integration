import React, { Dispatch, useEffect, useMemo, useRef, useState } from "react";
// react-hook-form
import { useFormContext } from "react-hook-form";
// redux
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../../redux/store";
import { updateMeta } from "../../../../redux/order/order.actions";
// model
import { InventoryItemModel } from "../../../../redux/inst/inst.reducer";
import { MissingInventoryList } from "../../../../redux/inst/missing-inventory";
// const
import { postColors, postTypesToCheck, } from "../../../../constants/Consts";
// util
import { accumulateInventoryCountForPosts } from "../../../../utils/InventoryFormat";
// enums
import { ProductCodes } from "../../../../shared/enums/product-code";
// ui
import CustomButton from "../../../../shared/components/Button/CustomButton";
import {  PlusCircle } from "react-bootstrap-icons";
import { CustomModal } from "../../../../shared/components/Modal/CustomModal";
import { ButtonGroup, Col, Form, Modal, Row } from "react-bootstrap";
import { convertToPlural } from "../../../../utils/TextFormat";
import { selectLinkSubAccounts, selectUser } from "../../../../redux/user/user.selectors";
import { FormInputDropdown } from "../../../../shared/components/FormComponents/FormInputDropdown";
import _ from 'lodash';
import InvPopUpComp from "./InvPopUpComp";
import { toast } from "react-toastify";
interface InstallationProps {
  // control?: any;
  name?: string;
  setValue?: any;
  updateStatus?: any;
  checkedStatus?: boolean;
  hasInstQty: any;
}

type InvPopUpCompRef = {
  toggleModal: (modalType: string) => void;
  revertInvChange: (title: string) => void;
};

const Installation: React.FunctionComponent<InstallationProps> = ({
  // control,
  name,
  checkedStatus,
  hasInstQty,
}) => {
  const dispatch: Dispatch<any> = useDispatch();

  const signList: InventoryItemModel[] = useSelector(
    (state: RootState) => state.inst.signList
  );
  const lockboxList = useSelector((state: RootState) => state.inst.lockboxList);
  const cart = useSelector((state: RootState) => state.order.cart);
  const riderList = useSelector((state: RootState) => state.inst.riderList);
  const market = useSelector((state: RootState) => state.order.propertyDetail.market);

  const propOnBehalf = useSelector((state: RootState) => state.order.propertyDetail.prop_on_behalf);

  const [signCustomerList, setSignCustomerList] = useState<InventoryItemModel[]>([]);
  const [signChildlist, setSignChildlist] = useState<InventoryItemModel[]>([]);
  const [signParentList, setSignParentList] = useState<InventoryItemModel[]>([]);

  const [lockboxCustomerList, setLockboxCustomerList] = useState<InventoryItemModel[]>([]);
  const [lockboxChildList, setLockboxChildList] = useState<InventoryItemModel[]>([]);
  const [lockboxParentList, setLockboxParentList] = useState<InventoryItemModel[]>([]);

  const [riderCustomerList, setRiderCustomerList] = useState<InventoryItemModel[]>([]);
  const [riderChildList, setRiderChildList] = useState<InventoryItemModel[]>([]);
  const [riderParentList, setRiderParentList] = useState<InventoryItemModel[]>([]);
  const popUpRef = useRef<InvPopUpCompRef>(null);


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
    //clear out each list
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

  const rawMissingInventoryList = useSelector((state: RootState) => state.inst.missingInventoryList);
  const missingInventoryList = useMemo(() => new MissingInventoryList(rawMissingInventoryList), [rawMissingInventoryList]);
  const [missingInventoryState, setMissingInventoryState] = useState(missingInventoryList);

  useEffect(() => {
    if (!_.isEqual(missingInventoryList, missingInventoryState)) {
      setMissingInventoryState(missingInventoryList);
    }
  }, [missingInventoryList]);

  const methods = useFormContext();
  const { control, setValue } = methods;

  React.useEffect(() => {
    postTypesToCheck.forEach((postType) => {
      const cartItem = cart?.find((item) => item.code === postType);
      if (cartItem && Object.entries(cartItem.meta).length === 0) {
        if (postType === ProductCodes.OVER_THE_WALL) {
          dispatch(updateMeta(cartItem.code, { color: "black", additionalCost: 0 }))
        } else {
          dispatch(
            updateMeta(cartItem.code, { color: "white", additionalCost: 0, })
          );
        }
      }

      switch (postType) {
        case ProductCodes.OVER_THE_WALL:
          setValue(`${postType}.postColor`, "black");
          break;
        default:
          setValue(`${postType}.postColor`, 'white');
      }
    });
  }, []);

  // custom-table
  // sign modal
  const [showSignModal, setShowSignModal] = React.useState(false);
  const [showRiderModal, setShowRiderModal] = React.useState(false);
  const [showLockboxModal, setShowLockboxModal] = React.useState(false);

  React.useEffect(() => {
    const handlePostRemoved = (event) => {
      const { postType } = event.detail;
      setValue(`${postType}.postColor`, "white");
    };
    window.addEventListener("postRemoved", handlePostRemoved);
    return () => {
      window.removeEventListener("postRemoved", handlePostRemoved);
    };
  }, []);

  const toggleModal = React.useCallback((modalType) => {
    if (modalType === "sign") {
      setShowSignModal((v) => !v);
    } else if (modalType === "rider") {
      const showWarning = riderList.every((item) => {
        if (item?.quantity > 0) {
          return item.hasOwnProperty("preference");
        }
        return true;
      });
      if (showWarning) {
        setShowRiderModal((v) => !v);
      } else {
        toast.warning('Please choose placement of Rider - above or below sign');
      }
    } else if (modalType === "lockbox") {
      setShowLockboxModal((v) => !v);
    }
  }, [riderList]);


const revertInvChange = async (title: string) => {
    if (popUpRef.current) {
        await popUpRef.current.revertInvChange(title);
    } else {
        console.warn('popUpRef.current is null');
    }
};


  const updatePreference = (event) => {
    console.log(event.target.value);
  }
  const colorChangeHandler = (e: any) => {
    dispatch(
      updateMeta(name, {
        color: e.target.value,
        additionalCost: e.target.value === "white" ? 0 : 10,
      })
    );
  };

  const modalStateMap = {
    showSignModal: showSignModal,
    showRiderModal: showRiderModal,
    showLockboxModal: showLockboxModal,
  };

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
  // Define the buttons and modals data
  const buttonsAndModals = [
    {
      title: "Sign",
      modalName: "showSignModal",
      condition: name === ProductCodes.INSTALL_SIGN_ONLY,
    },
    {
      title: "Rider",
      modalName: "showRiderModal",
      condition: name === ProductCodes.INSTALL_RIDER_ONLY,
    },

    {
      title: "Lockbox",
      modalName: "showLockboxModal",
      condition: name === ProductCodes.INSTALL_LOCKBOX_ONLY,
    },
  ];

  // Render the buttons and modals based on conditions
  const renderedButtonsAndModals = buttonsAndModals.map(
    ({ title, modalName, condition }, index) => {
      const [value, setValue] = React.useState('1');

      const handleChange = (event: React.SyntheticEvent, newValue: string) => {
        setValue(newValue);
      };

      return condition ||
        (name !== ProductCodes.INSTALL_SIGN_ONLY &&
          name !== ProductCodes.INSTALL_RIDER_ONLY &&
          name !== ProductCodes.INSTALL_LOCKBOX_ONLY &&
          name !== ProductCodes.RENTAL_RIDER) ? (
        <React.Fragment key={index}>
          {/* Button */}
          <Col className="col-md-4 rl-installation-radio">
            <ButtonGroup>
              <CustomButton
                className={`${hasInstQty === 1 ? "install-btn" : "install-btn-danger"}`}
                icon={<PlusCircle />}
                onClick={() => toggleModal(title.toLowerCase())}
                disabled={!checkedStatus}
              >
                <span className="rl-installation-radio">
                  {accumulateInventoryCountForPosts(
                    dataStateMap[title.toLowerCase()],
                    dataStateMap[title.toLowerCase() + "parent"],
                    dataStateMap[title.toLowerCase() + "child"],
                    name,
                    missingInventoryState,
                    title.toLowerCase(),
                  ) > 0 &&
                    accumulateInventoryCountForPosts(
                      dataStateMap[title.toLowerCase()],
                      dataStateMap[title.toLowerCase() + "parent"],
                      dataStateMap[title.toLowerCase() + "child"],
                      name,
                      missingInventoryState,
                      title.toLowerCase(),
                    )}{" "}
                  {accumulateInventoryCountForPosts(
                    dataStateMap[title.toLowerCase()],
                    dataStateMap[title.toLowerCase() + "parent"],
                    dataStateMap[title.toLowerCase() + "child"],
                    name,
                    missingInventoryState,
                    title.toLowerCase(),
                  ) > 1
                    ? convertToPlural(title)
                    : title}
                </span>
              </CustomButton>
            </ButtonGroup>
          </Col>

          {/* Modal */}
          <CustomModal
            showConfirmCallToAction={true}
            show={modalStateMap[modalName]}
            close={() => {
              revertInvChange(title);
            }}
            footer={false}
            header={true}
            headerTitle={title}
            size={"md"}
            className="reset-password reset-pwd-modal rl-custom-modal"
          >
            {/* Modal content */}
            <Modal.Body>
              <Form>
                < InvPopUpComp
                  ref={popUpRef}
                  title={title}
                  control={control}
                  name={name}
                  toggleModal={toggleModal}
                  showSave={true}
                  packageKey={false}
                />
                <div>
                </div>
              </Form>
            </Modal.Body>
          </CustomModal>
        </React.Fragment>
      ) : null;
    }
  );

  return (
    <div>
      <Row>{renderedButtonsAndModals}</Row>

      {/* Conditional Post Color selection */}
      {name !== ProductCodes.INSTALL_SIGN_ONLY &&
        name !== ProductCodes.INSTALL_RIDER_ONLY &&
        name !== ProductCodes.INSTALL_LOCKBOX_ONLY &&
        market === 'Phoenix' && (
          <Row style={{ display: "block", borderColor: 'red' }}>


            <FormInputDropdown
              name={`${name}.postColor`}
              control={control}
              options={
                name === ProductCodes.H_FRAME_LUX
                  ? postColors.filter((color) => color.value === "white")
                  : name === ProductCodes.OVER_THE_WALL
                    ? postColors.filter(
                      (color) =>
                        color.value === "black"
                    )
                    : postColors
              }
              label="Choose Post Color"
              defaultValue={name === ProductCodes.OVER_THE_WALL ? "black" : "white"}
              customOnChange={(e) => colorChangeHandler(e)}
              disabled={!checkedStatus}
              showEndAdornment={false}
            />
          </Row>
        )}
    </div>
  );
};

export default Installation;
