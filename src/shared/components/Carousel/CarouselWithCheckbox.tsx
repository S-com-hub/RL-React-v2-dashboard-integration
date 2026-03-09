import React, { Dispatch } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateMeta } from "../../../redux/order/order.actions";
import { Carousel, Col, Row } from "react-bootstrap";
import { FormInputCheckbox } from "../FormComponents/FormInputCheckbox";
import { useFormContext } from "react-hook-form";
import { FormInputText } from "../FormComponents/FormInputText";
import { RootState } from "../../../redux/store";
import { ProductCodes } from "../../enums/product-code";

interface CheckboxCarouselProps {
  items: any;
  code?: any;
  count: any;
}

const CheckboxCarousel: React.FunctionComponent<CheckboxCarouselProps> = ({
  items,
  code,
  count,
}) => {


  const methods = useFormContext();
  const { control, setError, clearErrors, setValue } = methods;
  console.log("------------------------------",items)
  const dispatch: Dispatch<any> = useDispatch();
  const cart = useSelector((state: RootState) => state.order.cart);
  const [currentRooms, setCurrentRooms] = React.useState<any>([]);
  const [selectedItems, setSelectedItems] = React.useState<any>([]);
  const handleCheckboxChange = (item) => {
    if (code === ProductCodes.VIRTUAL_TWILIGHT) {
      dispatch(
        updateMeta(code, {
          hue: item.value,
        })
      );
    } else {
      dispatch(
        updateMeta(code, {
          theme: item.value,
        })
      );
    }
    // setValue only the selected option
    items.forEach((it,index) => {

      if (it.value !== item.value) {
        setValue(`theme.${it.value}`, false);
      } else {
        setValue(`theme.${it.value}`, true);
      }


    });
  };

  function rearrangeArrayWithIndex(arr, index) {
    if (index >= 0 && index < arr.length) {
        const firstPart = arr.slice(index);
        const secondPart = arr.slice(0, index);
        arr=firstPart.concat(secondPart);
        return arr
    } else {
        return arr; // Return the original array if the index is out of bounds
    }
}

  const handleCartEffect = (
    cart,
    code,
    valueKey,
    setValueFunction,
    metaKey = null,
    setCurrentRoomsFunction = null
  ) => {
    React.useEffect(() => {
      const cartItem = cart?.find((item) => item.code === code);
      if (cartItem && Object.entries(cartItem.meta).length) {
        if (metaKey) {
          let selectedItems=[]
          items.forEach((it) => {
            if (it.value === cartItem.meta[metaKey]) {
              setValueFunction(`theme.${it.value}`, true);

               // Find the index of the selected element
               let selectedIndex =items.findIndex(item => item?.value === it.value);
               let selectedValue =items.find(item => item?.value === it.value);

               items=rearrangeArrayWithIndex(items,selectedIndex)
               setSelectedItems(items)
            }
          });


             
        }

        if (setCurrentRoomsFunction && cartItem.meta.rooms) {
          cartItem.meta.rooms.forEach((it) => {
            setValueFunction(`gnaw.${it.roomIndex}`, `${it.room_name}`);
          });
          setCurrentRoomsFunction(cartItem.meta.rooms);
        }
      }
    }, [cart]);
  };


  handleCartEffect(
    cart,
    ProductCodes.VIRTUAL_STAGING,
    "theme",
    setValue,
    "theme",
    setCurrentRooms
  );

  handleCartEffect(cart, ProductCodes.VIRTUAL_TWILIGHT, "theme", setValue, "hue");

  const handleRoomNameOnBlur = (event, index) => {
    // Create a new room object to add or update
    const newRoom = {
      roomIndex: index, // Assuming index is a valid index for the new room
      room_name: event.target.value, // Assuming this is the new room name
    };

    // Check if the roomIndex already exists in currentRooms
    const existingRoomIndex = currentRooms.findIndex(
      (room) => room.roomIndex === newRoom.roomIndex
    );

    if (existingRoomIndex !== -1) {
      // If the roomIndex already exists, update the room_name for that room
      currentRooms[existingRoomIndex].room_name = newRoom.room_name;
    } else {
      // If the roomIndex doesn't exist, add the entire newRoom object to currentRooms
      currentRooms.push(newRoom);
    }
    // Now you can dispatch the updated meta object with the updated rooms array
    dispatch(updateMeta(code, { rooms: currentRooms }));
  };

  return (
    <Row className="rl-virtual-twilight-slider">
      <Col className="rl-slider-content" md={code === ProductCodes.VIRTUAL_TWILIGHT ? 12 : 8}>
        <Carousel
          className="rl-virtual-twilight-slider-content"
          key={code}
          slide={true}
          interval={null}
          // slide={false}
          style={{ maxWidth: "40vw", maxHeight: "100px" }}
        >
          {selectedItems&&selectedItems.map((item, index) => (
            <Carousel.Item key={index}>
              <img
                className="d-block w-100"
                src={item.image_url}
                alt={item.label}
              />
              <FormInputCheckbox
                name={`theme.${item.value}`}
                control={control}
                label={item.label}
                type="radio"
                setValue={setValue}
                customOnChange={(e) => {
                  handleCheckboxChange(item);  
                }}
              />
            </Carousel.Item>
          ))}
        </Carousel>
      </Col>
      {code === ProductCodes.VIRTUAL_STAGING && (
        <Col md={4} className="mb-3 form-group rl-virtual-twilight">
          {Array.from({ length: count }).map((_, index) => (
            <Row key={index}>
              <FormInputText
                name={`gnaw.${index}` as const}
                control={control}
                // label="Room Name"
                placeholder="Room Name"
                onBlur={(event) => handleRoomNameOnBlur(event, index)}
              />
            </Row>
          ))}
        </Col>
      )}
    </Row>
  );
};

export default CheckboxCarousel;
