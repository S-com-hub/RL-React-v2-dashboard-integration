export const csvFileToArray = (text: any) => {
    const csvHeader = text.slice(0, text.indexOf("\n")).split(",");
    const csvRows = text.slice(text.indexOf("\n") + 1).split("\n");

    const array = csvRows.map(row => {
        const r = row.slice(0, -2);
        const values = r.split(",");


        const obj = csvHeader.reduce((object, header, index) => {
            object[header] = values[index];
            return object;
        }, {});
        return obj;
    });

    return array;
};

export const clearDataFromLocalStorage = (key:any) => {
    try {
      localStorage.removeItem(key);
      //console.log(`Data cleared from localStorage (Key: ${key})`);
    } catch (error) {
      console.error(
        `Error clearing data from localStorage (Key: ${key}):`,
        error
      );
    }
  };
