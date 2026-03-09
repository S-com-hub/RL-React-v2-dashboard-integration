export const filterArray = (inputArray) => {
  return inputArray.filter((item) => {
    // Check if the item is "custom" or if it matches the other conditions
    if (
      item !== "custom" &&
      item !== "" &&
      typeof item === "string" &&
      !item.includes("_") &&
      !item.includes(".") &&
      typeof item !== "boolean"
    ) {
      return true; // Keep the item
    }
    return false; // Exclude the item
  });
};


export const logErrors = (errorObject: any, prefix = "") => {
    for (const key in errorObject) {
      if (errorObject.hasOwnProperty(key)) {
        const error = errorObject[key];

        if (typeof error === "object" && error !== null) {
          // If the error is an object (possibly nested), recursively log its contents
          logErrors(error, `${prefix}${key}.`);
        } else {
          // Otherwise, log the error message
          // console.log(`${prefix}${key}:`, error);
          console.log(error);
        
        }
      }
    }
  };