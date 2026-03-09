export const phoneRegExp = /^\D*(\d\D*){10}$/;

export const zipCodeExp = /^[0-9]{5}(?:-[0-9]{4})?$/;

export const numericReExp = /^[0-9,]+$/;

export const currencyExp = /^[-]?[$]\d{1,3}(?:,?\d{3})*\.\d{2}$/;

export const dateExp = /^\d{4}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])$/;

export const rgxCvv = /^[1-9]\d{2}$/;
export const rgxMonth = /^(1[012]|0[123456789])$/;
export const rgxTwoDigits = /^[1-9]\d{1}$/;

export const alphaNumeric = /^[a-zA-Z0-9_]*$/;

export const normalizeInput = (value: any, previousValue: any) => {
  if (!value) return value;
  const currentValue = value.replace(/[^\d]/g, "");
  const cvLength = currentValue.length;

  if (!previousValue || value.length > previousValue.length) {
    if (cvLength < 4) return currentValue;
    if (cvLength < 7)
      return `(${currentValue.slice(0, 3)}) ${currentValue.slice(3)}`;
    return `(${currentValue.slice(0, 3)}) ${currentValue.slice(
      3,
      6
    )}-${currentValue.slice(6, 10)}`;
  }
};

export const rgxVimeoURL = /^(https?:\/\/)?(www\.)?(vimeo\.com\/)([0-9]+)(\/[^\s]*)?$/;

export const formatPhoneNumber = (value: any) => {
  // if input value is falsy eg if the user deletes the input, then just return
  if (!value) return value;
  if (typeof value !== "string") value = value.toString();

  // clean the input for any non-digit values.
  const phoneNumber = value.replace(/[^\d]/g, "");

  // phoneNumberLength is used to know when to apply our formatting for the phone number
  const phoneNumberLength = phoneNumber.length;
  // we need to return the value with no formatting if its less then four digits
  // this is to avoid weird behavior that occurs if you  format the area code to early
  if (phoneNumberLength < 4) return phoneNumber;

  // if phoneNumberLength is greater than 4 and less the 7 we start to return
  // the formatted number
  if (phoneNumberLength < 7) {
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
  }

  if (phoneNumberLength > 6 && phoneNumberLength < 10) {
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6)}`;
  }

  // Handle 10-digit format: (xxx) xxx-xxxx
  if (phoneNumber.length === 10) {
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
  }

  // Handle 11-digit format: x-xxx-xxx-xxxx
  if (phoneNumber.length === 11) {
    return `${phoneNumber[0]}-${phoneNumber.slice(1, 4)}-${phoneNumber.slice(4, 7)}-${phoneNumber.slice(7, 11)}`;
  }

  return "Invalid number";
};
