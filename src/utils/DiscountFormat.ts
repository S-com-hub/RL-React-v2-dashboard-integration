import { ChargeType } from "../constants/Consts"
import { DiscountCodeModel } from "../admin/models/DiscountCode";
import { getFields } from "./GetObjectById";
import { formatSqftRange } from "./SquareFootRangeFormat";

export const discountFormat = (data: any) => {
  const {
    code,
    admin_id,
    brokerage,
    brokerage_id,
    amount,
    is_common,
    customer,
    customer_id,
    id,
    package_product_variant_discount,
    product_variant_discount,
    recurrent,
    status,
    titleCompany,
    title_company_id,
    expire_ts,
    market_id,
    has_invoice_discount,
    invoice_discount_amount,
  } = data;

  let discount_product_mod = Object.keys(product_variant_discount).map(
    (key) => {
      return product_variant_discount[key];
    }
  );

  let discount_package_mod = Object.keys(package_product_variant_discount).map(
    (key) => {
      return package_product_variant_discount[key];
    }
  );

  let products: any = [];
  let product_variant_list: any = [];
  let packages: any = [];
  let plan_mod: any;
  let product_mod: any;
  let product_variant_mod: any;

  //   get product variants isolated to package

  discount_product_mod.map((prod: any, index: number) => {
    const prod_info = prod.product_variant_price;
    let unit: string;
    if (
      prod_info.squarefoot_id != null &&
      prod_info.squarefoot_id != undefined
    ) {
      unit = formatSqftRange(prod_info.squarefoot.square_foot_range);
      // unit = "square_foot_range";
    }
    if (prod_info.flat_rate && prod_info.flat_rate > 0) {
      unit = ChargeType.FLAT_RATE;
    }
    if (prod_info.per_photo && prod_info.per_photo > 0) {
      unit = ChargeType.PER_PHOTO;
    }

    product_variant_mod = {
      product_variant_discount_id: prod.id,
      product_variant_id: prod.product_variant_id,
      product_retail_price: prod_info.price,
      product_visibility: prod.visibility,
      product_discounted_price: prod.price,
      product_market: prod_info.market.name,
      product_service_time: prod_info.service_time,
      product_name: prod_info.product.name,
      product_unit: unit,
    };
    product_variant_list.push(product_variant_mod);
  });

  // get products variants related with package
  discount_package_mod.map((plan: any, index: number) => {
    const product_info =
      plan.package_product_variant_price.product_variant_price;
    const plan_info = plan.package_product_variant_price.packages;
    plan_mod = {
      plan_id: plan_info.id,
      plan_name: plan_info.name,
      plan_code: plan_info.code,
      plan_price: plan_info.price,
      plan_category: plan_info.package_type.name,
    };
    packages.push(plan_mod);

    let unit: string;
    if (
      product_info.squarefoot_id != null &&
      product_info.squarefoot_id != undefined
    ) {
      unit = formatSqftRange(product_info.squarefoot.square_foot_range);
      // unit = "square_foot_range";
    }
    if (product_info.flat_rate && product_info.flat_rate > 0) {
      unit = ChargeType.FLAT_RATE;
    }
    if (product_info.per_photo && product_info.per_photo > 0) {
      unit = ChargeType.PER_PHOTO;
    }

    product_mod = {
      product_retail_price: product_info.price,
      product_id: product_info.product_id,
      package_product_variant_id: plan.package_product_variant_id,
      product_price: plan.price,
      plan_id: plan.package_product_variant_price.package_id,
      product_variant_id: product_info.id,
      product_market: product_info.market.name,
      product_service_time: product_info.service_time,
      product_unit: unit,
      product_name: product_info.product.name,
    };
    products.push(product_mod);
  });

  //   remove duplicate packages
  const ids = packages.map((o) => o.plan_id);
  const filtered = packages.filter(
    ({ plan_id }, index) => !ids.includes(plan_id, index + 1)
  );

  //   push product variants to package where plan.plan_id = prod.plan_id
  const newArr = filtered.map((v) => {
    let packageProducts: any = [];
    products.map((p, index) => {
      if (p.plan_id === v.plan_id) {
        packageProducts.push(p);
      }
    });
    return { ...v, plan_products: packageProducts };
  });

  let discount_code: DiscountCodeModel = {
    code,
    admin_id,
    brokerage,
    brokerage_id,
    amount,
    customer,
    customer_id,
    id,
    is_common,
    recurrent,
    status,
    expire_ts,
    titleCompany,
    title_company_id,
    package_product_variant_list: newArr,
    product_variant_list,
    market_id,
    has_invoice_discount,
    invoice_discount_amount,
  };

  return discount_code;
};

export const distanceChargePriceModifierDataByAssignee = (zipCodeData) => {
  let priceModifier = 0;
  // console.log(zipCodeData)
  if (zipCodeData.pricing_zip_code_customer && zipCodeData.pricing_zip_code_customer.length > 0) {
    priceModifier = +(zipCodeData.pricing_zip_code_customer[0].price)
  } else if (zipCodeData.pricing_zip_code_brokerage && zipCodeData.pricing_zip_code_brokerage.length > 0) {
    priceModifier = +(zipCodeData.pricing_zip_code_brokerage[0].price)
  } else {
    priceModifier = +(zipCodeData.price_modifier)
  }
  return priceModifier;
};
