import { GET_MYINVENTORY_LIST } from './myInventory.types';
import { AppThunk } from '../store';
import InventoryService from '../../api/inventory.service';
import { toast } from 'react-toastify';

export const MyInventoryItemList = (data: number): AppThunk => async (dispatch) => {
  try {
    const response = await InventoryService.MyInventoryItemList(data);
    dispatch({
      type: GET_MYINVENTORY_LIST,
      payload: {
        inventoryList: response.data.data,
      },
    });
    return Promise.resolve();
  } catch (error) {
    const message =
      (error.response && error.response.data && error.response.data.message) ||
      error.message ||
      error.toString();
    toast.warning(message, { autoClose: false });
    return Promise.reject();
  }

};
