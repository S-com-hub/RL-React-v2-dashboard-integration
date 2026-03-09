import axiosInstance from "./interceptors/axios";

const MyInventoryItemList = async (id: number) => {

  return await axiosInstance.get(`inventory-item/${id}/inventory-item-list`)
}

const recycleInventoryItems = async (inventoryItems: { listingId: number, inventoryId: number }[], action: string, itemType: string) => {
  return await axiosInstance.post('inventory-item/recycle-inventory-items', {
    inventoryItems: inventoryItems,
    action: action,
    itemTypeDescription: itemType
  });

}

const updateLockboxCode = async (data) => {
  const { itemId, newCode, codeType } = data;
  return await axiosInstance.patch(`inventory-item/${itemId}/update-lb-code`, {
      newCode: newCode,
      codeType: codeType
  });
};

const InventoryService = {
  MyInventoryItemList,
  recycleInventoryItems,
  updateLockboxCode
};
export default InventoryService;