import { format, getYear } from "date-fns";
import { formatSqftRange } from "./SquareFootRangeFormat";
import { camalize,humanize } from "./TextFormat";
import { toTitleCase } from "./TitleCase";

export const transformEnumToOption = (Enum: any, filter?: (key: string) => boolean) => {
  let result: { value: string; label: string }[] = [];
  let keys = Object.keys(Enum);
  for (let i = 0; i < keys.length; i++) {
    let key = keys[i];
    if(filter == null || filter(key)) {
      let value = Enum[key];
      result.push({
        value: value,
        label: humanize(value),
      });
    }
  }
  return result;
}

export const transformNameToOption = (labelArray: any) => {
  let result: { value: string; label: string }[] = [];

  for (let i = 0; i < labelArray.length; i++) {
    result.push({
      value: camalize(labelArray[i]),
      label: labelArray[i],
    });
  }
  return result;
};

export const transformNameAndIdToOption = (labelArray: any) => {
  let result: { value: string; label: string, data: any}[] = [];
  for (let i = 0; i < labelArray.length; i++) {
    result.push({
      value: labelArray[i].id,
      label: labelArray[i].name,
      data: labelArray[i],
    });
  }
  return result;
};

export const transformProductNameAndIdToOption = (labelArray: any) => {
  let result: { value: string; label: string }[] = [];
  for (let i = 0; i < labelArray.length; i++) {
    result.push({
      value: labelArray[i].id,
      label: labelArray[i].name + " - " + labelArray[i].code,
    });
  }
  return result;
};

export const transformFirstNameAndLastNameToOption = (labelArray: any) => {
  let result: { value: string; label: string }[] = [];
  for (let i = 0; i < labelArray.length; i++) {
    result.push({
      value: labelArray[i].id,
      label:  labelArray[i].first_name + " " + labelArray[i].last_name,
    });
  }
  return result;
};
export const transformFirstNameLastNameAndIdToOption = (labelArray: any) => {
  let result: { value: string; label: string }[] = [];
  for (let i = 0; i < labelArray.length; i++) {
    result.push({
      value: labelArray[i].id,
      label: labelArray[i].first_name + " " + labelArray[i].last_name,
    });
  }
  return result;
};
export const transformNameAndIdToOptionWithDisable = (labelArray: any) => {
  let result: { value: any; label: string; disable?: boolean }[] = [];
  for (let i = 0; i < labelArray.length; i++) {
    result.push({
      value: labelArray[i].id,
      label: labelArray[i].name,
      disable: labelArray[i].disable ? labelArray[i].disable : false,
    });
  }
  return result;
};

export const transformNameAndIdToOptionWithEmail = (labelArray: any) => {
  let result: { value: string; label: string, data: any }[] = [];
  for (let i = 0; i < labelArray.length; i++) {
    result.push({
      value: labelArray[i].id,
      label:
        labelArray[i].first_name + " " + labelArray[i].last_name +
        " " +
        "(".concat(
          " " + labelArray[i].username
            ? labelArray[i].username
            : labelArray[i].email
        ) +
        ")",
      data: labelArray[i],
    });
  }
  return result;
};

export const transformAffiliateToOption = (labelArray: any) => {
  let result: { value: string; label: string, data: any }[] = [];
  for (let i = 0; i < labelArray.length; i++) {
    const item = labelArray[i];
    result.push({
      value: item.id,
      label:
        humanize(item.affiliate_type) + ": " + item.name + (item.email ? (" (" + item.email + ")") : ""),
      data: item,
    });
  }
  return result;
};

export const transformNameAndIdToOptionWithEmailBro = (labelArray: any) => {
  let result: { value: string; label: string; data: any }[] = [];
  for (let i = 0; i < labelArray.length; i++) {
    const email = labelArray[i].email;
    const emailString = email ? `(${email})` : ''; // If email is not null, concatenate; otherwise, use an empty string
    result.push({
      value: labelArray[i].id,
      label: labelArray[i].name + ' ' + emailString,
      data: labelArray[i],
    });
  }
  return result;
};
export const transformTrackAndDiscriptionToOption = (labelArray: any) => {
  let result: { value: string; label: string }[] = [];
  for (let i = 0; i < labelArray?.length; i++) {
    result.push({
      value: labelArray[i].id.toString(),
      label: labelArray[i].description,
    });
  }
  return result;
};
export const transformTrackAndDiscriptionToOptionWithImage = (labelArray: any) => {
  let result: { value: string; label: string; thumbnail: string }[] = [];
  for (let i = 0; i < labelArray?.length; i++) {
    result.push({
      value: labelArray[i].id.toString(),
      label: labelArray[i].discription,
      thumbnail: labelArray[i].thumbnail_url
    });
  }
  return result;
};

export const transformNameAndIdToOptionNumber = (labelArray: any) => {
  let result: { value: number; label: string }[] = [];
  for (let i = 0; i < labelArray.length; i++) {
    result.push({
      value: +labelArray[i].id,
      label: labelArray[i].name,
    });
  }
  return result;
};

//
export const transformRangeAndIdToOption = (labelArray: any) => {
  let result: { value: string; label: string }[] = [];
  for (let i = 0; i < labelArray.length; i++) {
    result.push({
      value: labelArray[i].id,
      label: formatSqftRange(labelArray[i].square_foot_range),
    });
  }
  return result;
};

export const extractValue = (primary_market, prop: any) => {
  let extractedValue = primary_market.map((item: any) => item[prop]);
  return extractedValue;
};
export const transformDescriptionAndIdToOption = (labelArray: any) => {
  let result: { value: string; label: string }[] = [];
  for (let i = 0; i < labelArray.length; i++) {
    result.push({
      value: labelArray[i].id,
      label: labelArray[i].description,
    });
  }
  return result;
};
export const transformMonthToOption = (monthArray: any) => {
  let result: { value: string; label: string }[] = [];
  for (let i = 0; i < monthArray.length; i++) {
    if (i >= 9) {
      result.push({
        value: `${i + 1}`,
        label: monthArray[i],
      });
    } else {
      result.push({
        value: 0 + `${i + 1}`,
        label: monthArray[i],
      });
    }
  }
  return result;
};
export const futureYearDropDown = () => {
  let result: { value: string; label: string }[] = [];
  let date = format(new Date(), "cccc LLLL d, yyyy");
  let currentYear = date.slice(date.length - 2);
  let currentYearNumber = +currentYear;
  let currentYearFull = date.slice(date.length - 4);
  for (let i = 0; i < 10; i++) {
    let yearValue = currentYearNumber + i;
    result.push({
      value: yearValue + "",
      label: "20" + yearValue + "",
    });
  }
  return result;
};

export const transformEmailAndIdToOption = (labelArray: any) => {
  let result: { value: string; label: string }[] = [];
  for (let i = 0; i < labelArray.length; i++) {
    result.push({
      value: labelArray[i].id,
      label: labelArray[i].email,
    });
  }
  return result;
};

export const transformLinkedAccountDropdoownOption = (labelArray: any) => {
  let result: { value: string; label: string }[] = [];
  for (let i = 0; i < labelArray.length; i++) {
    result.push({
      value: labelArray[i].id,
      label: labelArray[i].name + " " + "(" + labelArray[i].email + ")",
    });
  }
  return result;
};
