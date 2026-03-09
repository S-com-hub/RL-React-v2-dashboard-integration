export const groupBy = (items: any, key: any) =>
  items.reduce(
    (result: any, item: any) => ({
      ...result,
      [item[key]]: [...(result[item[key]] || []), item],
    }),
    {}
  );

  export const sortProducts = (products:any) => {
    const sortedProducts = [];
    
    const addToSortedProducts = (item) => {
      sortedProducts.push(item);
      
      const children = products.filter(child => child.parent_product_id === item.id);
      children.forEach(child => addToSortedProducts(child));
    };
  
    // Start with items that have no parent
    const rootItems = products.filter(item => item.parent_product_id === null);
    rootItems.forEach(rootItem => addToSortedProducts(rootItem));
  
    return sortedProducts;
  };
  


  
 export const groupBySubAddons = (items: any[], key: string) =>
  items.reduce((result: any, item: any) => {
    const groupKey =
      item.type === "Removal"
        ? "Installation"
        : item[key];

    if (!result[groupKey]) {
      result[groupKey] = [];
    }

    result[groupKey].push(item);

    return result;
  }, {});

  export const reorderSubAddonsByParent = (items, parentKey) => {
    const reorderedItems = [];
  
    items.forEach((item) => {
      if (item.quantity > 0) {
        reorderedItems.push(item);
  
        if (item.sub_products && item.sub_products.length > 0) {
          // Sort sub-products based on some criteria if needed
          const sortedSubProducts = item.sub_products.sort((a, b) => {
            // You can customize the sorting logic based on your requirements
            return a.id - b.id;
          });
  
          // Add sorted sub-products to the reordered list
          reorderedItems.push(...sortedSubProducts.filter((subItem) => subItem.quantity > 0));
        }
      }
    });
  
    return reorderedItems;
  };
export const removeDuplicates = (myArr, prop) => {
  return myArr.filter((obj, pos, arr) => {
    return arr.map((mapObj) => mapObj[prop]).indexOf(obj[prop]) === pos;
  });
};

export const arrayUnique = (array) => {
  const uniqueSet = new Set(array.map((item) => item.id));
  return Array.from(uniqueSet).map((id) => array.find((item) => item.id === id));
};


export const sumObjArray = (objArr: any[], attr: string) => {
  const sum = objArr.reduce((accumulator, object) => {
    return accumulator + parseInt(object[attr]);
  }, 0);

  return sum;
};

export const compareAndModifyArrWithObjectArr = (
  arr1: any[],
  objArr: [
    {
      compAttr: any;
      modifyAttr: any;
    }
  ],

  modifyVal: any
) => {
  const results = objArr.map((obj) => {
    if (arr1.includes(obj.compAttr)) {
      return { ...obj, modifyAttr: modifyVal };
    }
    return obj;
  });
  return results;
};

export const getMiddleObject = (objectArray) => {
  // Calculate the index of the middle object
  const middleIndex = Math.floor(objectArray.length / 2);

  // Access the middle object
  const middleObject = objectArray[middleIndex];

  return middleObject;
};

export const reorderObjectsByCode = (arr, codeToPrioritize) => {
  if (!Array.isArray(arr)) {
    // console.error("Invalid input: arr must be an array.");
    return arr; // Return the input array as is
  }

  const objectsWithCode = arr.filter(obj => obj.code === codeToPrioritize);
  const objectsWithoutCode = arr.filter(obj => obj.code !== codeToPrioritize);

  if (objectsWithCode.length === 0) {
    return arr; // No objects with the specified code, return the original array
  }

  return [...objectsWithCode, ...objectsWithoutCode];
};

export const reorderObjectsByCodeLeastToPrioritize = (arr, codeToPrioritize) => {
  if (!Array.isArray(arr)) {
    return arr;
  }

  const objectsWithCode = arr.filter(obj => obj.code === codeToPrioritize);
  const objectsWithoutCode = arr.filter(obj => obj.code !== codeToPrioritize);

  if (objectsWithCode.length === 0) {
    return arr;
  }

  return [...objectsWithoutCode, ...objectsWithCode];
};

export const reorderObjectsByCodes = (arr, codesToPrioritize) => {
  if (!Array.isArray(arr)) {
    // console.error("Invalid input: arr must be an array.");
    return arr; // Return the input array as is
  }

  const reorderedArray = [];

  // Add objects with codes in the specified order
  codesToPrioritize.forEach(code => {
    const matchingObject = arr.find(obj => obj.code === code);
    if (matchingObject) {
      reorderedArray.push(matchingObject);
    }
  });

  // Add objects that were not in the specified order
  const remainingObjects = arr.filter(obj => !codesToPrioritize.includes(obj.code));
  reorderedArray.push(...remainingObjects);

  return reorderedArray;
};

export const findHighestAdjacent = (arr) => {
  let maxAdjacent = null;
  for (let i = 0; i < arr.length - 1; i++) {
    if (maxAdjacent === null || arr[i] > maxAdjacent) {
      maxAdjacent = arr[i];
    }
    if (arr[i + 1] > maxAdjacent) {
      maxAdjacent = arr[i + 1];
    }
  }
  return maxAdjacent;
};
export const findHighestAdjacentWithMiddle = (arr) => {
  if (arr.length !== 3) {
    return null; // Handle cases where the array doesn't have exactly three elements
  }

  const middleHeight = arr[1]; // Middle element's height
  const maxAdjacent = Math.max(arr[0], arr[2]); // Compare the side elements

  return { middleHeight, maxAdjacent };
}
