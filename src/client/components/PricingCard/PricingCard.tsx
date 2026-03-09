import React, { Dispatch } from "react";
import { useNavigate } from "react-router-dom";
// redux
import { useDispatch, useSelector } from "react-redux";
import {
  addParentProductToPlan,
  setSelectedPlan,
} from "../../../redux/plan/plan.actions";
// model
import { PackageModel } from "../../../shared/model/Package";
// ui
import CustomButton from "../../../shared/components/Button/CustomButton";
import { Card, Col, ListGroup, ListGroupItem } from "react-bootstrap";
import { dynamicSort } from "../../../utils/GetObjectById";
import {
  addPropertyDetail,
  addToDistance,
  addToOrder,
  getOrderSummarySnapshot, setPackageWithPost,
  updateMeta,
} from "../../../redux/order/order.actions";
import { CartItemModel } from "../../model/CartItem";
import { REACT_APP_REDIRECT_URL, REACT_APP_REDIRECT_URL_LOGIN } from "../../../config";
import {findHighestAdjacentWithMiddle, getMiddleObject} from "../../../utils/GroupBy";
import { calculateIncreaser } from "../../../utils/NumberFormat";
import { RootState } from "../../../redux/store";
import { PlanRequestModel } from "../../model/PlanRequestModel";
import { ProductCodes } from "../../../shared/enums/product-code";
import {selectLinkSubAccounts, selectUser} from "../../../redux/user/user.selectors";
import { AddOnModel } from "../../../shared/model/AddOn";
import {hues, postTypesToCheck, themes} from "../../../constants/Consts";
import { logout } from "../../../redux/auth/auth.actions";

const useAuth = () => {
  let user: any;
  const _user = localStorage.getItem("user");

  if (_user) {
    user = JSON.parse(_user);
  }
  if (user) {
    if (user && user?.user?.admin_roles) {
      return {
        auth: true,
        role: user?.user?.admin_roles[0].role,
      };
    } else {
      return {
        auth: true,
        role: "user",
      };
    }
  } else {
    return {
      auth: false,
      role: null,
    };
  }
};

interface PricingCardProps {
  show: boolean | undefined;
  data: PackageModel[];
  params: any;
  routeFrom?: any;
}

const PricingCard: React.FunctionComponent<PricingCardProps> = ({
  data,
  show = false,
  params,
  routeFrom,
}) => {
  const navigate = useNavigate();
  const dispatch: Dispatch<any> = useDispatch();

  const planRequestData: PlanRequestModel = useSelector(
    (state: RootState) => state.order.planRequestData
  );
  const selectedUser = useSelector(selectUser);
  const linkedSubAccountList = useSelector(selectLinkSubAccounts);
  const propOnBehalf = useSelector((state: RootState) => state.order.propertyDetail.prop_on_behalf);
  const propOnBehalfAccount = linkedSubAccountList.find((account: { id: any; }) => account.id === propOnBehalf);

  const { auth, role } = useAuth();
  const addonsList: AddOnModel[] = useSelector(
    (state: RootState) => state.product.productsList
  );

  const handlePlanSelect = (data: PackageModel) => {
    dispatch(setSelectedPlan(data));
    const addonsWithSubProducts = addonsList.filter(
      (addon) => addon.sub_product && addon.sub_product.length > 0
    );

    // Map addonList objects to a dictionary for faster lookup
    const addonDictionary = {};
    addonsWithSubProducts.forEach((addon) => {
      addonDictionary[addon.code] = addon.sub_product;
    });

    data.products &&
      data.products
        .filter((item) => item.only_on_card === 0)
        .map((product) => {
          const correspondingAddon = addonDictionary[product.code];
          if (product.code === ProductCodes.MLS_ENTRY) {
            dispatch(
              addPropertyDetail({
                mls_entry_option: "myself",
                mls_username: propOnBehalf ? propOnBehalfAccount.mls_login : selectedUser.mls_login,
                mls_password: propOnBehalf ? propOnBehalfAccount.mls_password : selectedUser.mls_password,
                mls_type: "full",
              })
            );
          }
          if (product.parent_product_id) {
            const parentProduct = addonsList.find(
              (addon) => addon.id === product.parent_product_id
            );
            const correspondingProduct = data.products.find(
              (item) => item.id === product.parent_product_id
            );
            const correspondingParentAddon = addonDictionary[parentProduct.code];
            if (!correspondingProduct) {
              const addonPlanData: CartItemModel = {
                name: parentProduct.name,
                id: parentProduct.id,
                price: parentProduct.price,
                initialPrice: parentProduct.initialPrice,
                product_variant_id: parentProduct.product_variant_id,
                discount: 0,
                quantity: 1,
                sub_products: correspondingParentAddon || [],
                // incremental: product.is_count,
                type: "included",
                code: parentProduct.code,
                time: parentProduct.time ? parentProduct.time : 0,
                distance_charge:
                  parentProduct.distance_charge &&
                  parentProduct.distance_charge,
                meta: {},
              };

              dispatch(addToOrder(addonPlanData));
              dispatch(addParentProductToPlan(parentProduct));
            }
          }

          const planData: CartItemModel = {
            name: product.name,
            id: product.id,
            price: product.price,
            initialPrice: product.initialPrice,
            product_variant_id: product.product_variant_id,
            discount: 0,
            quantity: 1,
            sub_products: correspondingAddon || [],
            // incremental: product.is_count,
            type: "included",
            code: product.code,
            time: product.time ? product.time : 0,
            distance_charge: product.distance_charge && product.distance_charge,
            meta: {},
          };

          if(!planData.price)planData.price = 0;
          if(!planData.initialPrice)planData.initialPrice = 0;
          dispatch(addToOrder(planData));
          if (product.code === ProductCodes.MLS_ENTRY) {
            dispatch(
              updateMeta(ProductCodes.MLS_ENTRY, {
                mls: {
                  mls_entry_option: "myself",
                  mls_username: propOnBehalf ? propOnBehalfAccount.mls_login : selectedUser.mls_login,
                  mls_password: propOnBehalf ? propOnBehalfAccount.mls_password : selectedUser.mls_password,
                  mls_type: "full",
                  mls_upload: null,
                },
              })
            );
          }
          if (product.code === ProductCodes.VIRTUAL_TWILIGHT) {
            dispatch(updateMeta(product.code, {hue: getMiddleObject(hues).value}))
          }
          if (product.code === ProductCodes.VIRTUAL_STAGING) {
            dispatch(updateMeta(product.code, {
              rooms: [{ room_name: "", roomIndex: 0 }],
              theme: getMiddleObject(themes).value,
            }))
          }
          if (postTypesToCheck.includes(product.code as ProductCodes)) {
            dispatch(setPackageWithPost(true));
          }
        });

    data.products.map((item) => {
      if (item.distance_charge > 0) {
        dispatch(addToDistance());
      }
    });
    dispatch(getOrderSummarySnapshot());
  };

  const [cardHeights, setCardHeights] = React.useState([]);
  const [sideHeights, setSideHeights] = React.useState(null);
  const [midHeight, setMidHeight] = React.useState(null);
  React.useEffect(() => {
    const logCardHeights = () => {
      if (data) {
        const heights =
          data &&
          data.map((_, index) => {
            const cardElement = document.querySelector(
              `#pricing-card-${index}`
            );
            if (cardElement) {
              const cardHeight = cardElement.clientHeight;
              return { index, height: cardHeight };
            }
            return { index, height: 0 };
          });
        setCardHeights(heights);

        let finalCalculatedArr = calculateHeights(heights);
      }
    };
    if (data) {
      logCardHeights();
    }
  }, [data, window.innerHeight]);
  // console.log(cardHeights)

  const calculateHeights = (exArray) => {
    // Clone the input array to avoid modifying the original array
    let descSortArray = exArray.sort((a, b) => b.height - a.height);
    if (descSortArray[0].index === 0 || descSortArray[0].index === 2) {
      const highestHeight = descSortArray[0].height;
      setMidHeight(highestHeight * 1.25);
      setSideHeights(highestHeight);
    } else {
      const highestHeight = descSortArray[0].height;
      const secondHighestHeight = descSortArray[1].height;
      setMidHeight(highestHeight * 1.04);
      setSideHeights(secondHighestHeight);
    }
    return descSortArray;
  };

  return (
    <>
      {data &&
        data.sort(dynamicSort("web_position")).map((item, index) => {
          return (
            <Col
              key={index}
              className="pricingPlan__col col-12 col-md-6 col-md-4 col-lg-4 col-xl-4"
            >
              <Card
                id={`pricing-card-${index}`}
                style={
                  cardHeights && {
                    minHeight:
                      index === 0 || index === 2
                        ? `${sideHeights}px`
                        : `${midHeight}px`,
                  }
                }
                className="pricingPlan__col__card pricing_card text-center"
              >
                <Card.Header className="pricingPlan__col__card__header">
                  {item.name}
                </Card.Header>
                <Card.Body className="pricingPlan__col__card__body pricingPlan__col__card__body__price">
                  <Card.Text className="pricingPlan__col__card__body__text">
                    <span>$</span>
                    {item.price}
                  </Card.Text>

                  {item.save > 0 && routeFrom !== "wordpress" ? (
                    <Card.Text className="pricingPlan__col__card__body__text saving">
                      save ${item.save}
                    </Card.Text>
                  ) : null}
                </Card.Body>
                <Card.Body className="pricingPlan__col__card__body card-list-body">
                  <ListGroup className="pricingPlan__col__card__body__list list-group-flush">
                    {item.products!.map((addOn, index) => {
                      return (
                        <React.Fragment key={index}>
                          {addOn.code === "marketing_materials" ? (
                            [
                              "Virtual Tour",
                              "Branded Photos",
                              "Branded Flyers",
                              "Single Property Website",
                            ].map((itemName, subIndex) => (
                              <ListGroupItem
                                key={subIndex}
                                className="pricingPlan__col__card__body__list__item"
                              >
                                {itemName}
                              </ListGroupItem>
                            ))
                          ) : (
                            <ListGroupItem
                              key={index}
                              className="pricingPlan__col__card__body__list__item"
                            >
                              {addOn.nice_name ? addOn.nice_name : addOn.name}
                            </ListGroupItem>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </ListGroup>
                </Card.Body>

                <Card.Body
                  className="pricingPlan__col__card__body select-btn"
                  onClick={() => {
                    if (routeFrom == "wordpress") {
                      if (auth) {
                        window.parent.location.href = `${REACT_APP_REDIRECT_URL}/pricing/${item.id}`;
                      } else {
                        window.parent.location.href = REACT_APP_REDIRECT_URL_LOGIN;
                      }
                    } else {
                      navigate(
                        `/pricing/${item.code}?squarefoot=${planRequestData.square_foot}&zipcode=${planRequestData.zip_code}&discount_code=${planRequestData.discount_code}`
                      );
                    }
                  }}
                >
                  {routeFrom == "wordpress" ? 
                    <CustomButton>
                    Select
                  </CustomButton> :
                  (
                    <CustomButton onClick={() => handlePlanSelect(data[index])}>
                      Select
                    </CustomButton>
                  )}
                </Card.Body>
              </Card>
            </Col>
          );
        })}
    </>
  );
};

export default PricingCard;
