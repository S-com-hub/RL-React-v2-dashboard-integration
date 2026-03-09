import * as React from "react";
import { TableContainer, Tooltip, Zoom } from "@mui/material";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";

import { Dash, Plus, X } from "react-bootstrap-icons";
import { ButtonGroup, Col, Modal, Row } from "react-bootstrap";
import { PackageModel } from "../../../shared/model/Package";
import {
  addToOrder,
  getInvOrder,
  getOrderSummarySnapshot,
  removeFormDistance,
  removeFromInvOrder,
  removeFromOrder,
} from "../../../redux/order/order.actions";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "react";
import { CustomModal } from "../../../shared/components/Modal/CustomModal";
import CustomButton from "../../../shared/components/Button/CustomButton";
import { CartItemModel } from "../../model/CartItem";
import { RootState } from "../../../redux/store";
import {
  removeInvItemOnly,
  removeInventoryItemFromCart,
  removePost,
} from "../../../redux/inst/inst.actions";
import { MissingInventory, MissingInventoryList } from "../../../redux/inst/missing-inventory";
import {
  invTypesToCheckChargeForOne,
  optionsToCheck,
  postTypesOnlyToCheck,
  postTypesToCheck,
} from "../../../constants/Consts";
import { findContainedOption } from "../../../utils/TextFormat";
import OrderTotalWidget from "./OrderTotalWidget";
import {
  groupBy,
  groupBySubAddons,
  reorderObjectsByCodeLeastToPrioritize,
  reorderSubAddonsByParent,
  sortProducts,
} from "../../../utils/GroupBy";
import { ProductCodes } from "../../../shared/enums/product-code";
import InfoIcon from '@mui/icons-material/Info';
interface OrderDetailGridProps {
  selectedPlan: PackageModel;
}

const OrderDetailGrid: React.FunctionComponent<OrderDetailGridProps> = ({
  selectedPlan,
}) => {
  const dispatch: Dispatch<any> = useDispatch();

  const invItemOrder: any[] = useSelector(
    (state: RootState) => state.order.invItemOrder
  );

  const cart: CartItemModel[] = useSelector(
    (state: RootState) => state.order.cart
  );
  const unselectPackage: CartItemModel[] = useSelector((state: RootState) => state.order.unselectedPackagePost);

  const reorderedCart = reorderSubAddonsByParent(cart, "parent_product_id");
  const groupedAddons = groupBySubAddons(reorderedCart, "type");
  const {
    Photography = [],
    Videography = [],
    Drone = [],
    Installation = [],
    Marketing = [],
    MLS = [],
    included = [],
  } = groupedAddons;

  // Combine all the addons
  const filteredCombinedPlanList = [
    ...Photography,
    ...Videography,
    ...Drone,
    ...MLS,
    ...Marketing,
  ].filter((item) => item.quantity > 0);

  const combinedPlanList = sortProducts(filteredCombinedPlanList);

  const { signList, lockboxList, riderList, rentalRiderList, missingInventoryList } = useSelector(
    (state: RootState) => state.inst
  );


  // Combine all the lists into a single array
  const combinedList = [
    ...signList,
    ...lockboxList,
    ...riderList,
    ...rentalRiderList,
    ...MissingInventoryList.getInventoryItems(missingInventoryList)
  ].filter((item) => item.quantity > 0);

  const [deleteCartItem, setDeleteCartItem] = React.useState<any>({
    // name: ""
  });
  //  Delete Confirmation
  const [showCartItemDeleteModal, setShowCartItemDeleteModal] =
    React.useState(false);

  const toggleModalCartItemDelete = React.useCallback((item) => {
    setShowCartItemDeleteModal((v) => !v);
    setDeleteCartItem(item);
  }, []);

  const removeFromCart = (AddonData) => {
    if (invTypesToCheckChargeForOne.includes(AddonData.code)) {
      if (
        invItemOrder &&
        invItemOrder.length > 1 &&
        invItemOrder[0] === AddonData.code
      ) {
        // all  invTypesToCheckChargeForOne items in the cart
        const matchingItems = cart.filter((item) =>
          invTypesToCheckChargeForOne.includes(item.code as ProductCodes)
        );

        // Remove items with the same code as AddonData.code
        const filteredItems = matchingItems.filter(
          (item) => item.code !== AddonData.code
        );

        let firstItemUpdated = false;

        // Iterate over filteredItems and remove them from the order
        filteredItems.forEach((item) => {
          dispatch(removeFromOrder(item.code));
        });

        // Iterate over filteredItems again to update the price of the first item to 25
        filteredItems.forEach((item) => {
          if (!firstItemUpdated) {
            item.price = AddonData.price;
            item.initialPrice = AddonData.initialPrice;
            firstItemUpdated = true;
          }
        });

        filteredItems.forEach((item) => {
          dispatch(addToOrder(item));
        });
        // here i want to loop through cart and collect cart items where  invTypesToCheckChargeForOne.includes(cart.code) and return them in an array
      }
      const customEvent = new CustomEvent(
        "invTypesToCheckChargeForOneRemoved",
        {
          detail: { code: AddonData.code },
        }
      );
      window.dispatchEvent(customEvent);
      dispatch(getInvOrder());
    }

    if (postTypesOnlyToCheck.includes(AddonData.code)) {
      dispatch(
        removeInvItemOnly(findContainedOption(AddonData.code, optionsToCheck))
      );
    }

    if (
      AddonData.code === ProductCodes.PREMIUM_MATTERPORT_3D_FLOOR_PLAN ||
      AddonData.code === ProductCodes.EXPRESS_MATTERPORT_3D_FLOOR_PLAN
    ) {
      const cartItem2D = cart?.find(
        (item) => item.code === ProductCodes.FLOOR_PLAN_2D
      );
      if (cartItem2D) {
        dispatch(removeFromOrder(cartItem2D.code));
      }
    }

    if (postTypesToCheck.includes(AddonData.code)) {
      dispatch(removePost(AddonData.code));

      const customEvent = new CustomEvent("postRemoved", {
        detail: { postType: AddonData.code },
      });
      window.dispatchEvent(customEvent);
    }
    dispatch(removeFromOrder(AddonData.code));
    // removing sub_products
    if (AddonData.sub_products && Array.isArray(AddonData.sub_products)) {
      AddonData.sub_products.forEach((subProduct) => {
        const { code } = subProduct;
        dispatch(removeFromOrder(code));
      });
    }

    if (AddonData.distance_charge) {
      dispatch(removeFormDistance());
    }
    dispatch(getOrderSummarySnapshot());
    toggleModalCartItemDelete(AddonData);
  };

  return (
    <Row>
      <Col md={6} className="mb-4">
        <TableContainer component={Paper} style={{ minHeight: 200 }}>
          <Table sx={{ minWidth: 550 }}>
            <TableHead>
              <TableRow>
                <TableCell>Package </TableCell>
                <TableCell align="right">Price</TableCell>
                <TableCell align="center">Quantity</TableCell>
                {/* <TableCell align="center">Delete</TableCell> */}
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell>{selectedPlan.name}</TableCell>
                <TableCell align="right">
                  <span className="price-unit">$&nbsp;</span>
                  {selectedPlan.initialPrice}
                </TableCell>
                <TableCell align="center">1</TableCell>
              </TableRow>

              {included &&
                reorderObjectsByCodeLeastToPrioritize(
                  included,
                  "marketing_suite"
                ).map((feature, index) => (
                  <TableRow
                    key={index}
                    sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                  >
                    <TableCell component="th" scope="row">
                      {feature.name}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
        <OrderTotalWidget />
      </Col>
      <Col md={6}>
        {combinedPlanList && combinedPlanList.length > 0 && (
          <TableContainer
            component={Paper}
            style={{ minHeight: 100 }}
            className="mb-4"
          >
            <Table sx={{ minWidth: 550 }}>
              <TableHead>
                <TableRow>
                  <TableCell>ADD-ONS </TableCell>

                  <TableCell align="left">Price</TableCell>
                  <TableCell align="center">Quantity</TableCell>
                  <TableCell align="center">Delete</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {combinedPlanList &&
                  reorderObjectsByCodeLeastToPrioritize(
                    combinedPlanList,
                    "Marketing"
                  ).map((feature, index) => (
                    <TableRow
                      key={index}
                      sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                    >
                      <TableCell align="left" component="th" scope="row">
                        {feature?.parent_product_id ? null : feature.name}
                        {feature?.parent_product_id ? feature.name : null}
                      </TableCell>                     

                      {/* <TableCell component="th" scope="row"></TableCell> */}
                      <TableCell align="left" component="th" scope="row">
                        <span className="price-unit">$&nbsp;</span>
                        {feature.initialPrice}
                      </TableCell>

                      <TableCell align="center" component="th" scope="row">
                        {feature.quantity}
                      </TableCell>

                      <TableCell align="center" className="rl-delete-icon">
                        {/* <TrashFill></TrashFill> */}
                        {feature?.parent_product_id ? null : (
                          <X
                            onClick={() => toggleModalCartItemDelete(feature)}
                          />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* signs lockboxes and posts */}
        {((combinedList && combinedList.length > 0) ||
          (Installation && Installation.length > 0)) && (
            <TableContainer
              component={Paper}
              style={{ minHeight: 100 }}
              className="mb-4"
            >
              <Table sx={{ minWidth: 550 }}>
                <TableHead>
                  <TableRow>
                    <TableCell className="rl-order-tbl-inventory">
                      Inventory{" "}
                    </TableCell>
                    {Marketing ? <TableCell align="left"> </TableCell> : null}
                    <TableCell align="left">Price</TableCell>
                    <TableCell align="center">Quantity</TableCell>
                    <TableCell align="center">Delete</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {Installation &&
                    Installation.map((feature, index) => (
                      <TableRow
                        key={index}
                        sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                      >
                        <TableCell align="left" component="th" scope="row">
                          {feature.name === 'Trip Fee' ? (
                            <Tooltip TransitionComponent={Zoom} title="All inventory items will be scheduled for your selected post install date unless stated otherwise in special instructions.">
                              <span ><InfoIcon /> {feature.name}</span>
                            </Tooltip>
                          ) : feature.name}
                        </TableCell>
                        {Marketing ? (
                          <TableCell
                            align="left"
                            component="th"
                            scope="row"
                          ></TableCell>
                        ) : null}
                        <TableCell align="left" component="th" scope="row">
                          <span className="price-unit">$&nbsp;</span>
                          {feature.initialPrice}
                        </TableCell>

                        <TableCell align="center" component="th" scope="row">
                          {feature.quantity}
                        </TableCell>

                        {
                          feature.name === 'Trip Fee' ? '' :
                            <TableCell align="center" className="rl-delete-icon">
                              <X onClick={() => toggleModalCartItemDelete(feature)} />
                            </TableCell>
                        }
                      </TableRow>
                    ))}
                  {combinedList &&
                    combinedList.map((installationItem, index) => (
                      <TableRow
                        key={index}
                        sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                      >
                        <TableCell align="left" component="th" scope="row">
                          {(installationItem.id != 0) ?
                            installationItem.type + (installationItem.description ? ": " + installationItem.description : "")
                            : 'Missing ' + installationItem.type + ': ' + MissingInventoryList.getDescription(missingInventoryList, installationItem.type)}
                        </TableCell>
                        {Marketing ? (
                          <TableCell
                            align="left"
                            component="th"
                            scope="row"
                          ></TableCell>
                        ) : null}
                        <TableCell align="left" component="th" scope="row">
                          <span className="price-unit">&nbsp;</span>
                          included
                        </TableCell>

                        <TableCell align="center" component="th" scope="row">
                          {installationItem.quantity}
                        </TableCell>

                        <TableCell align="center" className="rl-delete-icon">
                          <X
                            onClick={() =>
                              toggleModalCartItemDelete(installationItem)
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ))}

                  {unselectPackage &&
                    unselectPackage.map((feature, index) => (
                      <TableRow
                        key={index}
                        sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                      >
                        <TableCell align="left" component="th" scope="row">
                          {feature.name}
                        </TableCell>
                        {Marketing ? (
                          <TableCell
                            align="left"
                            component="th"
                            scope="row"
                          ></TableCell>
                        ) : null}
                        <TableCell align="left" component="th" scope="row">
                          <span className="price-unit">-$&nbsp;</span>
                           {feature.initialPrice}
                        </TableCell>

                        <TableCell align="center" component="th" scope="row">
                          {feature.quantity}
                        </TableCell>

                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
      </Col>
      {/* delete confirmation */}
      <CustomModal
        showConfirmCallToAction={true}
        show={showCartItemDeleteModal}
        close={toggleModalCartItemDelete}
        footer={false}
        header={true}
        className="rl-custom-modal rl-confirm-modal"
        headerTitle="Confirm Delete?"
        size="sm"
      >
        <Modal.Body className="reset-password">
          <form>
            <Row>
              <span>Are you sure you want to delete this add On?</span>
            </Row>

            <Row className="mb-4 mt-4 rl-modal-btn">
              <ButtonGroup className="my-1">
                <CustomButton
                  onClick={() => removeFromCart(deleteCartItem)}
                  className="btn btn-primary mx-2"
                >
                  Delete
                </CustomButton>
                <CustomButton
                  className="btn btn-cancel rl-btn-secondary mx-2"
                  onClick={() => toggleModalCartItemDelete(deleteCartItem)}
                >
                  Cancel
                </CustomButton>
              </ButtonGroup>
            </Row>
          </form>
        </Modal.Body>
      </CustomModal>
    </Row>
  );
};

export default OrderDetailGrid;
