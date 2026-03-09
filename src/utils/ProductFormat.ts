import { ChargeType } from "../constants/Consts"
import DiscountCodeService from "../api/discount.service";

export const productModelFormat = async (productList: any, filterObj: any) => {
  let formatedProductList: any = [];
  let discountValidity: any;
  if (
    filterObj &&
    filterObj.discount_code &&
    filterObj.discount_code !== "null"
  ) {
    discountValidity = await DiscountCodeService.discountCodeValidity({
      filterObj: { ...filterObj, zipcode: filterObj.zip_code },
    });
  }

  productList.map((product: any, index: number) => {
    let products_mod: any = {
      name: product.name,
      id: product.id,
      type: product.product_type.name,
      is_addon: product.is_addon,
      is_featured: product.is_featured,
      description: product.description,
      distance_charge: product.distance_charge && product.distance_charge,
      is_wordpress_visible:
        product.is_wordpress_visible && product.is_wordpress_visible,
      only_on_card: product.only_on_card && product.only_on_card,
      more_information: product.more_information,
      product_photos: product.product_photos,
      product_videos: product.product_videos,
      code: product.code,
      view_type: product.view_type,
      parent_product_id: product.parent_product_id,
      parent_product: product.parent_product,
      visibility: 1,
      time: 0,
      button_action: product.button_action,
    };

    if (filterObj && !filterObj.squarefoot && !filterObj.zip_code) {
      if (filterObj.wordPress) {
        const minPrice = product.product_variant_price.reduce(
          (min, variant) => {
            return Math.min(min, variant.price);
          },
          Infinity
        );
        products_mod.price = minPrice;
      } else {
        formatedProductList.push(products_mod);
      }
    } else {
      const productVarient = product.product_variant_price;
      if (productVarient && productVarient.length > 0) {
        const productVari = productVarient[0];
        const prodVariDiscount = productVarient[0].product_variant_discount;

        const squarefoot = productVari.squarefoot_id;
        const flat_rate = productVari.flat_rate;
        const per_photo = productVari.per_photo;
        const unit = squarefoot
          ? squarefoot
          : flat_rate
          ? ChargeType.FLAT_RATE
          : per_photo
          ? ChargeType.PER_PHOTO
          : null;
        products_mod.time = productVari.service_time;
        products_mod.product_variant_id = productVari.id;

        products_mod.unit = unit;
        products_mod.market = productVari.market_id;

        if (prodVariDiscount && prodVariDiscount.length > 0) {
          //validate that current discount code matches product discount variant
          const discountCodeExsist = prodVariDiscount.find(
            (discount) => discount.discount_id == discountValidity.id
          );

          if (discountCodeExsist) {
            products_mod.price = parseInt(discountCodeExsist.price);
            products_mod.discount = productVari.price - discountCodeExsist.price;
            products_mod.visibility = discountCodeExsist.visibility;
          } else {
            products_mod.price = parseInt(productVari.price);
            products_mod.discount = 0;
          }
        } else {
          products_mod.price = parseInt(productVari.price);
          products_mod.discount = 0;
        }
        products_mod.initialPrice = parseInt(productVari.price);
        products_mod.service_time = productVari.service_time;
      } else {
        products_mod.initialPrice = parseInt(product.price);
        products_mod.service_time = 0;
        products_mod.price = parseInt(product.price);
        products_mod.discount = 0;
      }
    }

    formatedProductList.push(products_mod);
  });
  const groupProduct = groupByParentProduct(formatedProductList, false);
  const groupProduct2 = groupByParentProduct(groupProduct, true);
  return groupProduct2;
};

const groupByParentProduct = (formatedProductList: any, remove: boolean) => {
  let groupArray: any = [];
  return formatedProductList.reduce((acc, val, ind, array) => {
    const sub_product = [];
    array.forEach((el, i) => {
      if (
        sub_product.includes(el.parent_product_id) ||
        el.parent_product_id === val.id
      ) {
        sub_product.push(el);
      }
    });

    if (!val.parent_product_id && remove) {
      groupArray.push({ ...val, sub_product });
      return groupArray;
    } else {
      return acc.concat({ ...val, sub_product });
    }
  }, []);
};
