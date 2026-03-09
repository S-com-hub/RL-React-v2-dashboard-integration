import { lockboxTypes } from "../constants/Consts";
import { InventoryItemModel } from "../shared/model/InventoryItem";
import { invImageURL } from "./TextFormat";
import {ImageUrls} from "../shared/enums/image-urls";

//   },
const formatInventory = async (inventoryList: any, itemType: string) => {
  const list: InventoryItemModel[] = [];
  if (inventoryList.length > 0) {
    inventoryList.forEach((inventoryItem: any) => {
      const hasCustomer = inventoryItem.customer_id !== null;

      if (itemType === "riders" && !hasCustomer) {
        return;
      }

      if (
        itemType === "lockboxes" ||
        (inventoryItem[itemType] &&
          inventoryItem[itemType].length > 0 &&
          inventoryItem[itemType][0].inventory_item)
      ) {
        const lockboxImage = lockboxTypes.find(
          (item) => item.label === inventoryItem.type
        );
        if (itemType === 'lockbox' && !lockboxImage) {
          console.log(`No lockbox image for type '${inventoryItem.type}'`);
        }

        list.push({
          customer_id: inventoryItem.customer_id,
          type_id: itemType === "lockboxes" ? null : inventoryItem.id,
          id:
            itemType === "lockboxes"
              ? inventoryItem.inventory_item_id
              : inventoryItem[itemType][0].inventory_item_id,
          type: inventoryItem.type
            ? inventoryItem.type
            : inventoryItem[itemType][0].inventory_item.type,
          quantity: 0,
          in_stock: inventoryItem.stock ? inventoryItem.stock : 0,
          width: 32,
          post: null,
          description: inventoryItem.description,
          label: inventoryItem.label ? inventoryItem.label : '',
          inventory_item_has_photo:
            itemType === "lockboxes"
              ? lockboxImage?.image_url
              : inventoryItem.image && inventoryItem.image !== ""
                ? invImageURL(
                  inventoryItem.image
                )
                : ImageUrls[itemType],
        });
      }
    });
  }

  return list;
};
const formatInventoryRental = async (inventoryList: any, itemType: string) => {
  const list: InventoryItemModel[] = [];
  if (inventoryList.length > 0) {
    inventoryList.forEach((inventoryItem: any) => {
      const hasCustomer = inventoryItem.customer_id !== null;

      if (itemType === "riders" && hasCustomer) {
        return;
      }

      if (
        itemType === "lockboxes" ||
        (inventoryItem[itemType] &&
          inventoryItem[itemType].length > 0 &&
          inventoryItem[itemType][0].inventory_item)
      ) {
        const lockboxImage = lockboxTypes.find(
          (item) => item.label === inventoryItem.type
        );

        list.push({
          customer_id: inventoryItem.customer_id,
          type_id: itemType === "lockboxes" ? null : inventoryItem.id,
          id:
            itemType === "lockboxes"
              ? inventoryItem.inventory_item_id
              : inventoryItem[itemType][0].inventory_item_id,
          type: inventoryItem.type
            ? inventoryItem.type
            : inventoryItem[itemType][0].inventory_item.type,
          quantity: 0,
          in_stock: inventoryItem.stock ? inventoryItem.stock : 0,
          width: 32,
          post: null,
          description: inventoryItem.description,
          label: inventoryItem.label ? inventoryItem.label : '',
          inventory_item_has_photo:
            itemType === "lockboxes"
              ? lockboxImage.image_url
              : inventoryItem.image !== 'none'
                ? invImageURL(
                  inventoryItem.image
                )
                : "https://rocket-staging.s3.us-west-1.amazonaws.com/8fe5c4ab9b0ac5c03e2cef0f9480f4a3.jpg",
        });
      }
    });
  }
  return list;
};

export const inventorySignFormat = async (inventoryList: any) => {
  return formatInventory(inventoryList, "signs");
};

export const inventoryRiderFormat = async (inventoryList: any) => {
  return formatInventory(inventoryList, "riders");
};
export const inventoryRentalRiderFormat = async (inventoryList: any) => {
  return formatInventoryRental(inventoryList, "riders");
};
export const inventoryLockboxFormat = async (inventoryList: any) => {
  return formatInventory(inventoryList, "lockboxes");
};
export const accumulateInventoryCountForPosts = (data, parentData, childData, postType, missingInvState, invType) => {
  let customerCount = data.reduce((count, element) => {
    if (element.post && element.post.length > 0) {
      const postOfType = element.post.find((post) => post.type === postType);
      if (postOfType) {
        count += postOfType.count || 0;
      }
    }
    return count;
  }, 0);

  let parentCount = parentData.reduce((count, element) => {
    if (element.post && element.post.length > 0) {
      const postOfType = element.post.find((post) => post.type === postType);
      if (postOfType) {
        count += postOfType.count || 0;
      }
    }
    return count;
  }, 0);

  let childCount = childData.reduce((count, element) => {
    if (element.post && element.post.length > 0) {
      const postOfType = element.post.find((post) => post.type === postType);
      if (postOfType) {
        count += postOfType.count || 0;
      }
    }
    return count;
  }, 0);

  let missingCount = () => {
    const missingItem = missingInvState.list.find((item) => item.invType === invType);

    if (missingItem) {
      return 1;
    } else {
      return 0;
    }
  }

  return customerCount + parentCount + childCount + missingCount();
};

export const accumulateRentalRiderQuantity = (items) => {
  return items.reduce((totalQuantity, currentItem) => {
    return totalQuantity + currentItem.quantity;
  }, 0);
};

export const processData = (data) => {
  const filteredData = data.filter(item => item.data && item.data.type);
  const groupedData = filteredData.reduce((acc, item) => {
    const typeKey = item.data.type.split(' - ')[0];
    if (!acc[typeKey]) {
      acc[typeKey] = [];
    }
    acc[typeKey].push(item);
    return acc;
  }, {});
  return groupedData;
};

export function getImageUrlByType(type: string | number) {
  return ImageUrls[type] || ImageUrls.regular;
}
export const getUserId = (): number | null => {
  try {
    const _user = localStorage.getItem("user");
    if (!_user) return null;
    const data = JSON.parse(_user);
    return data?.id ?? null;
  } catch (error) {
    console.error("Invalid user data in localStorage:", error);
    return null;
  }
};
