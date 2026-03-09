import CustomButton from "../../../shared/components/Button/CustomButton";
import { Box, Checkbox, FormControl, FormControlLabel, Grid, Radio, RadioGroup, TextField, TextareaAutosize, useMediaQuery } from '@mui/material';
import { ChangeEventHandler, Dispatch, useEffect, useState } from 'react';
import OrderService from "../../../api/order.service";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { toast } from "react-toastify";
import { toTitleCase } from "../../../utils/TitleCase";
import ToastSpinner from "../../../shared/components/ToastSpinner/ToastSpinner";
import { ImageUrls } from "../../../shared/enums/image-urls";
import { niceName } from "../../../utils/Split";
import { DesktopDatePicker, MobileDatePicker } from "@mui/x-date-pickers";
import { databaseFormat, dataFormate } from "../../../utils/DateFormat";
import { getAppointmentDetail } from "../../../redux/order/order.actions";
import { useDispatch } from "react-redux";
import dayjs from "dayjs";

interface InventoryItem {
  appointment_data?: any;
  inventory_item_id: string;
  itemType: string;
  customerPhoto: string;
  filename: string;
  id: string;
  description: string;
  lockboxType: string;
}

interface RemoveInventoryProps {
  removeInventory: string;
  toggleInventoryModal: () => void;
  setDataFetched?: React.Dispatch<React.SetStateAction<boolean>>;
  marketId?: number;
}
export default function RemoveInventory({
  removeInventory,
  toggleInventoryModal,
  setDataFetched,
  marketId,
}: RemoveInventoryProps) {
  const dispatch: Dispatch<any> = useDispatch();
  const [formData, setFormData] = useState({
    listing_has_inventory_item_id: [],
    removalDate: null,
    instructions: '',
  });
  const [disableRemoveBtn, setDisableRemoveBtn] = useState(false);
  const [data, setData] = useState<InventoryItem[] | null>()
  const [open, setOpen] = useState(false)
  const itemType = ['post', 'sign', 'rider', 'lockbox - SentriLock', 'lockbox - Construction', 'lockbox - Supra', 'flyer_box', 'flyer_tube', 'windchain'];
  const [lockboxOptions, setLockboxOptions] = useState({
    'lockbox - SentriLock': { selected: false, method: "", customText: "" },
    'lockbox - Construction': { selected: false, method: "", customText: "" },
    'lockbox - Supra': { selected: false, method: "", customText: "" }
  });

  useEffect(() => {
    let isMounted = true;
    OrderService.inventoryItemId(removeInventory).then(
      (response) => {
        if (isMounted) {
          setData(response.data);
        }
      }, (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        toast.warning(toTitleCase(message));
      })
    return () => {
      isMounted = false;
    };
  }, [removeInventory]);
  function removeInventoryItem(data: any) {
    const loadingToastId = toast(
      <ToastSpinner message="Processing..." type="loading" />,
      {
        closeButton: false,
        autoClose: false,
      }
    );
    OrderService.RemoveInventory(removeInventory, data).then(
      (response) => {
        toast.dismiss(loadingToastId);
        toast.success(toTitleCase('removed inventory successfully'));

        toggleInventoryModal()
        setDataFetched(prevState => !prevState);
        dispatch(getAppointmentDetail(removeInventory));

      }, (error) => {
        const message =
          (error.response &&
            error.response.data &&
            error.response.data.message) ||
          error.message ||
          error.toString();
        toast.warning(toTitleCase(message));
      }
    )
  }

  const onKeyDown = (e) => {
    e.preventDefault();
  }
  function disableWeekends(date: any) {
    const day = new Date(date).getDay();
    if (day === 0) {
      return true
    }
    // Disable today
    const currentTime = dayjs();
    const today = currentTime.startOf('day');
    if (date.isSame(today, 'day')) {
      return true;
    }

    // Disable July 4th
    if (date.date() === 4 && date.month() === 6) {
      return true;
    }

    if (date.date() === 2 && date.month() === 8 && date.year() === 2024) return true;

    // Disable December 24th and 25th
    if ((date.date() === 24 && date.month() === 11) || (date.date() === 25 && date.month() === 11)) {
      return true;
    }

    // Disable November 28st
    //todo update this for every year
    if (date.date() === 28 && date.month() === 10) {
      return true;
    }
  }

  function disableSaturday(date) {
    const day = date.getDay();
    return day === 6; // 6 is Saturday
  }


  function getAdjustedDate() {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);

    if (now.getHours() >= 16) {
      tomorrow.setDate(tomorrow.getDate() + 1);
    }

    while (disableSaturday(tomorrow) || (now.getDay() === 6 && now.getHours() >= 16 && tomorrow.getDay() === 1)) {
      tomorrow.setDate(tomorrow.getDate() + 1);
    }

    return tomorrow;
  }

  const tomorrow = getAdjustedDate();
  const handleChange: ChangeEventHandler<HTMLTextAreaElement | HTMLInputElement> = (event) => {
    const { name, value, type } = event.target;
    let Id = '';
    const selectedItem = data?.find((item) => {
      if (item.itemType === 'lockbox') {
        return ('lockbox - ' + item.lockboxType + "_" + item.id) === name;
      }
      return `${item.itemType}_${item.id}` === name
    });
    if (selectedItem) {
      Id = selectedItem.id;
    }

    if (type === 'text' || type === 'textarea') {
      setFormData({
        ...formData,
        [name]: value,
      });
    }

    if (type === 'checkbox') {
      const checked = (event.target as HTMLInputElement).checked;
      setFormData(prevFormData => {
        const updatedFormData = { ...prevFormData };
        updatedFormData[name] = checked;

        if (checked) {
          if (/.*_\d+$/.test(name) && checked) {
            updatedFormData.listing_has_inventory_item_id.push(Id);
          } else {
            updatedFormData.listing_has_inventory_item_id.push(name)
          }
        } else {
          const index = updatedFormData.listing_has_inventory_item_id.indexOf(Id);
          if (index !== -1) {
            updatedFormData.listing_has_inventory_item_id.splice(index, 1);
          } else {
            const nameIndex = updatedFormData.listing_has_inventory_item_id.indexOf(name);
            if (nameIndex !== -1) {
              updatedFormData.listing_has_inventory_item_id.splice(nameIndex, 1);
            }
          }
        }

        return updatedFormData;
      });
      let cleanedName = name;
      if (name.includes("_")) {
        const [before, after] = name.split("_");
        if (/^\d+$/.test(after)) {
          cleanedName = before;
        }
      }

      if (
        cleanedName === 'lockbox - SentriLock' ||
        cleanedName === 'lockbox - Construction' ||
        cleanedName === 'lockbox - Supra'
      ) {
        setLockboxOptions(prev => ({
          ...prev,
          [cleanedName]: {
            ...prev[cleanedName],
            selected: checked
          }
        }));
      }
    }
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formDataToSend: any = {};

    formDataToSend.instructions = formData.instructions;
    formDataToSend.appointment_service_id = formData.listing_has_inventory_item_id;
    formDataToSend.removalDate = databaseFormat(formData.removalDate.$d);

    const lockboxKeyTransfer: any = {};
    Object.keys(lockboxOptions).forEach((lockboxType) => {
      if (lockboxOptions[lockboxType].selected && lockboxOptions[lockboxType].method) {
        const method = lockboxOptions[lockboxType].method;
        if (method === "custom") {
          lockboxKeyTransfer[lockboxType] = lockboxOptions[lockboxType].customText;
        } else {
          lockboxKeyTransfer[lockboxType] = method;
        }
      }
    });

    if (Object.keys(lockboxKeyTransfer).length > 0) {
      formDataToSend.lockboxKeyTransfer = lockboxKeyTransfer;
    }

    if (formDataToSend.appointment_service_id.length === 0) {
      toast.warning(toTitleCase("Please select at least one item to remove  "));
      return;
    }
    if (!formDataToSend.removalDate) {
      toast.warning(toTitleCase("Please select a desired date for this removal"));
      return;
    }

    const selectedLockboxes = Object.keys(lockboxOptions).filter(
      (lockboxType) => lockboxOptions[lockboxType].selected
    );
    for (const lockboxType of selectedLockboxes) {
      if (!lockboxOptions[lockboxType].method) {
        toast.warning(toTitleCase(`Please select a key transfer option for ${lockboxType}`));
        return;
      }
    }

    removeInventoryItem(formDataToSend);
  };

  const getItemServiceStatus = (appointmentData) => {
    const serviceStatus = appointmentData.service_status;
    let serviceStatusText;
    const serviceCode = appointmentData.service_type;
    const productType = appointmentData.product.product_type.name;

    const removalProduct = productType === 'Removal';
    const removalServiceCode = (serviceCode == 'removal' || ['sign_removal', 'rider_removal', 'lockbox_removal'].includes(serviceCode))
    if (removalProduct || removalServiceCode) {
      if (serviceStatus?.status === 'complete') {
        serviceStatusText = "Removed " + dataFormate(serviceStatus.added_datetime);
      } else {
        serviceStatusText = "Scheduled for Removal";
      }
    }

    const installationProduct = productType === 'Installation';
    const installationServiceCode = (serviceCode == 'installation' || ['sign_install', 'rider_install', 'lockbox_install'].includes(serviceCode))
    if (installationProduct || installationServiceCode) {
      if (serviceStatus.status === 'complete') {
        serviceStatusText = "Installed " + dataFormate(serviceStatus.added_datetime);
      } else {
        serviceStatusText = "Scheduled for installation";
      }
    }

    return serviceStatusText;
  }

  const disableItemRemovalRequest = (appointmentData) => {
    const serviceType = appointmentData.service_type;
    const productType = appointmentData.product.product_type.name;
    const serviceStatus = appointmentData.service_status;

    const isInstallationProduct = productType === 'Installation';
    const isInstallationServiceCode = (serviceType == "installation" || ['sign_install', 'rider_install', 'lockbox_install'].includes(serviceType));
    return !((isInstallationProduct || isInstallationServiceCode) && serviceStatus.status === 'complete');
  }
  const isGeneralItemInstall = (appointmentData) => {
    return ['sign_install', 'rider_install', 'lockbox_install', 'sign_removal', 'rider_removal', 'lockbox_removal'].includes(appointmentData.service_type);

  }
  const isInFormData = (item, labelName) => {
    const serviceType = item.appointment_data.service_type;
    let labelToCheck: string;
    if (['sign_install', 'rider_install', 'lockbox_install', 'sign_removal', 'rider_removal', 'lockbox_removal'].includes(serviceType)) {
      labelToCheck = labelName;
    } else {
      labelToCheck = `${labelName}_${item.id}`
    }
    return formData[labelToCheck];
  }


  function getImageUrl(type: string | number) {
    return ImageUrls[type] || ImageUrls.regular;
  }
  const getImageSourceForLabel = (labelName: string) => {
    const imageMap = {
      'lockbox - SentriLock': ImageUrls.SentriLock,
      'sign': ImageUrls.sign,
      'rider': ImageUrls.rider,
      'post': ImageUrls.regular,
      'flyer_tube': ImageUrls.flyer_tube,
      'flyer_box': ImageUrls.flyer_box,
      'windchain': ImageUrls.windchain,
      'lockbox - Construction': ImageUrls.Construction,
      'lockbox - Supra': ImageUrls.Supra,
    };
    return imageMap[labelName] || ImageUrls.sign;
  };
  const renderItemImage = (item: InventoryItem | null, imageSource: string) => {
    if (!item) {
      return <img src={imageSource} alt="General Image" />;
    }

    if (item.customerPhoto) {
      return (
        <img
          src={`${process.env.REACT_APP_AWS_IMAGE_URL_KEY}${item.customerPhoto}`}
          alt="Not Found"
        />
      );
    }

    if (item.filename) {
      return (
        <img
          src={`${process.env.REACT_APP_AWS_IMAGE_URL_KEY}${item.filename}`}
          alt="General Image"
        />
      );
    }

    if (item.itemType === 'post') {
      return <img src={getImageUrl(item.description)} alt="General Image" />;
    }

    if (item.itemType === 'lockbox') {
      const lockboxImageUrl = item.appointment_data.service_type === 'lockbox_install'
        ? getImageUrl('lockbox')
        : getImageUrl(item.lockboxType);
      return <img src={lockboxImageUrl} alt="General LB Image" />;
    }

    return <img src={imageSource} alt="General No Image" />;
  };
  const renderLockboxOptions = (labelName: string) => {
    if (!lockboxOptions[labelName]?.selected) return null;

    return (
      <div style={{ width: "60%" }}>
        <FormControl component="fieldset">
          <RadioGroup
            value={lockboxOptions[labelName].method}
            onChange={(e) => {
              const value = e.target.value;
              setLockboxOptions(prev => ({
                ...prev,
                [labelName]: {
                  ...prev[labelName],
                  method: value,
                  customText: value !== "custom" ? "" : prev[labelName].customText
                }
              }));
            }}
          >
            <FormControlLabel value="no key transfer" control={<Radio />} label="No key" />
            <FormControlLabel value="Leave Key with Homeowner" control={<Radio />} label="Leave Key with Homeowner" />
            <FormControlLabel value="Leave Key in Electrical Panel" control={<Radio />} label="Leave Key in Electrical Panel" />
            <FormControlLabel value="Leave under the front door mat" control={<Radio />} label="Leave under the front door mat" />
            <FormControlLabel value="custom" control={<Radio />} label="Other" />
          </RadioGroup>
          {lockboxOptions[labelName].method === "custom" && (
            <TextareaAutosize
              className="form-control rlform-control"
              aria-label="empty textarea"
              placeholder="Describe where you want us to place the Key"
              value={lockboxOptions[labelName].customText}
              required
              onChange={(e) => {
                setLockboxOptions(prev => ({
                  ...prev,
                  [labelName]: {
                    ...prev[labelName],
                    customText: e.target.value
                  }
                }));
              }}
              style={{ marginTop: '8px' }}
            />
          )}
        </FormControl>
      </div>
    );
  };
  const isLockboxType = (labelName: string) => {
    return labelName === 'lockbox - SentriLock' ||
      labelName === 'lockbox - Construction' ||
      labelName === 'lockbox - Supra';
  };
  const renderInventoryItem = (item: InventoryItem | null, labelName: string, imageSource: string) => {
    const isLockbox = isLockboxType(labelName);
    const gridSize = isLockbox && lockboxOptions[labelName]?.selected ? 8 : 4;
    const checkboxName = item && isGeneralItemInstall(item.appointment_data)
      ? labelName
      : item ? `${labelName}_${item.id}` : labelName;

    return (
      <Grid item xs={12} md={gridSize} className="mb-5 text-strat" key={item ? `${labelName}_${item.id}` : `${labelName}_placeholder`}>
        <Box className="mainbox-outer" sx={{ display: "flex", gap: 2 }}>
          <div>
            <div className="d-flex align-items-center">
              <div className="Inventory-items mr-3 inventory-Box">
                {renderItemImage(item, imageSource)}
              </div>
            </div>
            <FormControlLabel
              control={
                <Checkbox
                  checked={item ? isInFormData(item, labelName) : formData[labelName] || false}
                  onChange={handleChange}
                  className="RL-checkbox"
                  name={checkboxName}
                  disabled={item ? disableItemRemovalRequest(item.appointment_data) : false}
                />
              }
              label={niceName(labelName)}
            />
            {item && <div>{getItemServiceStatus(item.appointment_data)}</div>}
          </div>
          {isLockbox && renderLockboxOptions(labelName)}
        </Box>
      </Grid>
    );
  };

  const isMobile = useMediaQuery('(max-width:600px)');
  const PickerComponent = isMobile ? MobileDatePicker : DesktopDatePicker;

  return (
    <>
      <form onSubmit={handleSubmit}>

        <Grid container spacing={2} className="mb-5">
          <Grid item xs={12} md={2} className="text-strat">
            <label htmlFor="" className="RL-label">Removal Date <span className={'text-danger'}>*</span></label>
          </Grid>
          <Grid item xs={12} md={10}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <PickerComponent
                className="form-control rlform-control"
                open={open}
                value={formData?.removalDate}
                disablePast
                disableHighlightToday={true}
                minDate={tomorrow}
                shouldDisableDate={disableWeekends}
                onChange={(newValue) => {
                  setOpen(false)
                  setFormData({ ...formData, removalDate: newValue })
                }
                }
                onClose={() => setOpen(false)}
                onOpen={() => setOpen(true)}
                renderInput={(params) => (
                  <TextField {...params}
                    onKeyDown={onKeyDown}
                    required
                    onClick={(e) => setOpen(true)}
                    InputProps={{
                      endAdornment: null,
                    }}
                  />
                )}
                onError={() => { setDisableRemoveBtn(true); }}
                onAccept={() => { setDisableRemoveBtn(false); }}
              />
            </LocalizationProvider>

          </Grid>
        </Grid>

        <Grid container spacing={1} className="mb-6">
          {itemType.map((labelName) => {
            const items = data && data.filter(item => {
              if (item.itemType === 'lockbox') {
                return 'lockbox - ' + item.lockboxType === labelName;
              }
              return item.itemType === labelName;
            });

            const imageSource = getImageSourceForLabel(labelName);

            if (items && items.length > 0) {
              return items.map((item) => renderInventoryItem(item, labelName, imageSource));
            }

            if (labelName === 'flyer_tube' || labelName === 'flyer_box' || labelName === 'windchain') {
              return null;
            }
            if (labelName === 'lockbox - SentriLock' && !(marketId === 4 || marketId === 16)) {
              return null;
            }
            return renderInventoryItem(null, labelName, imageSource);
          })}
        </Grid>
        <h1 className="rl-title-content rl-remove-content" style={{ marginBottom: '20px' }}>
          <span>
            <h1>Special Instructions ?</h1>
            <div>
              <TextareaAutosize
                className="form-control rlform-control"
                aria-label="empty textarea"
                placeholder="Add and Special Instructions for us to follow for this Removal Request"
                name="instructions"
                value={formData.instructions}
                onChange={handleChange}
              />
            </div>
          </span>
        </h1>

        <Grid container justifyContent="center" className="mb-4 mt-4 rl-modal-btn">
          <CustomButton type="submit" className="mx-2 rl-btn-primary" disabled={disableRemoveBtn} >
            Remove
          </CustomButton>
          <CustomButton
            className="mx-2 rl-btn-secondary"
            onClick={toggleInventoryModal}
          >
            Cancel
          </CustomButton>
        </Grid>
      </form >
    </>
  );
}




