import { ChargeType } from "../constants/Consts"
import DiscountCodeService from "../api/discount.service";

export const packageModelFormat = async (packageList: any, filterObj: any) => {
  let plans: any = [];
  let package_mod: any;
  let discountValidity: any;
  if (filterObj && filterObj.discount_code) {
    discountValidity = await DiscountCodeService.discountCodeValidity({
      filterObj: { ...filterObj, zipcode: filterObj.zip_code },
    });
  }
  packageList.map((plan: any, index: number) => {
    let products: any = [];
    let package_price = 0;
    // package details
    package_mod = {
      package_type: plan.package_type.name && plan.package_type.name,
      parent_package: plan.parent_package && plan.parent_package,
      isParent: plan.parent_package && plan.parent_package_id ? false : true,
      name: plan.name,
      id: plan.id,
      price: parseInt(plan.price),
      category_id: plan.category_id,
      code: plan.code,
      time: plan.totl_service_time ? plan.totl_service_time : 0,
      web_position: plan.web_position,
      discount: plan.save_price_discount || 0,
    };
    const { package_has_product } = plan;
    if (filterObj && filterObj.discount_code) {
      package_mod.save = plan.save_price_discount + plan.save_price_package;
    } else {
      package_mod.save = plan.save_price_package;
    }
    package_has_product.map((pack_has_prod, index) => {
      const product = pack_has_prod.products;
      // product details
      let products_mod: any = {
        name: product.name,
        id: product.id,
        type: product.product_type.name,
        nice_name: product.nice_name,
        product_photos: product.product_photos,
        product_videos: product.product_videos,
        is_addon: product.is_addon,
        is_featured: product.is_featured,
        description: product.description,
        more_information: product.more_information,
        parent_product_id: product.parent_product_id,
        parent_product:product.parent_product,
        code: product.code,
        distance_charge: product.distance_charge && product.distance_charge,
        is_wordpress_visible:
          product.is_wordpress_visible && product.is_wordpress_visible,
        only_on_card: product.only_on_card && product.only_on_card,
      };

      if (filterObj && !filterObj.square_foot && !filterObj.zip_code) {
        products.push(products_mod);
      } else {
        const productVarient = product.product_variant_price;
        if (productVarient) {
          return productVarient.map((productVari, index) => {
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
            products_mod.unit = unit;
            products_mod.market = productVari.market_id;
            products_mod.product_variant_id = productVari.id;

            const packageProductVarient = productVari.package_has_product_variant;
            if (packageProductVarient) {
              packageProductVarient.map((packageProductVari, index) => {
                if (
                  packageProductVari.package_id === plan.id &&
                  parseInt(packageProductVari.price ? packageProductVari.price : 0.0)
                ) {
                  let discountPrice = null;
                  if (discountValidity) {
                    discountPrice = checkDiscountPrice(packageProductVari, discountValidity);
                  }
                  products_mod.service_time = packageProductVari.service_time;
                  products_mod.initialPrice = parseInt(packageProductVari.price ? packageProductVari.price : 0.0);

                  if (discountPrice) {
                    products_mod.price = parseInt(discountPrice);
                  } else {
                    products_mod.price = parseInt(packageProductVari.price ? packageProductVari.price : 0.0);
                  }
                }
              });
            } else {
              products_mod.price = parseInt(productVari.price ? productVari.price : 0.0);
              products_mod.service_time = productVari.service_time ? productVari.service_time : 0;
              products_mod.initialPrice = parseInt(productVari.price ? productVari.price : 0.0);
            }
            if (!products_mod.price) products_mod.price = 0;

            package_price = package_price + parseInt(products_mod.price ? products_mod.price : 0.0);
            products.push(products_mod);
          });
        }
      }
    });
    package_mod.products = products;
    package_mod.price = package_price;
    package_mod.initialPrice = package_mod.price + package_mod.discount;
    plans.push(package_mod);
  });

  return plans;
};

const checkDiscountPrice = (packageProductVarient: any, discountCode: any) => {
  const packageProductDiscount =
    packageProductVarient.package_product_variant_discount;
  let discountPrice = null;

  if (packageProductDiscount && packageProductDiscount.length > 0) {
    const discountCodeExsist = packageProductDiscount.find(
      (discount) => discount.discount_id == discountCode.id
    );

    if (discountCodeExsist) {
      discountPrice = discountCodeExsist.price;
    }
  }

  return discountPrice;
};
