import { ChargeType } from "../constants/Consts"

export const formatSqftRange = (str: string) => {
  if (str === ChargeType.PER_PHOTO || str === ChargeType.FLAT_RATE) {
    return str;
  } else {
    let strArr = str?.replace(/[&\/\\+" "]/g, "").split("-");
    const newArr = [];
    strArr?.forEach((element: any) =>
      newArr.push(Intl.NumberFormat("en-US").format(element))
    );

    if (newArr.length < 2) {
      newArr[0] = newArr[0] + "+";
    }
    return newArr.join(" - ");
  }
};
