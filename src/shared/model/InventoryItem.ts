export interface InventoryItemModel {
  id: any;
  type_id?: any;
  type: any;
  quantity: number;
  in_stock: number;
  width: number;
  post?: { type: string; count: number }[];
  description: string;
  inventory_item_has_photo: string;
  label:string;
  customer_id?: any;
  preference?: string;
}
