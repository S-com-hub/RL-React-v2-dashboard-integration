export const getObjectById = (array, id) => {
  let object = array.find((x) => x.id === id);
  return object;
};

export const getFields = (input, field) => {
  var output = [];
  for (var i = 0; i < input.length; ++i) output.push(input[i][field]);
  return output;
};

export const dynamicSort = (property: any) => {
  return function (a, b) {
    return a[property] < b[property] ? -1 : a[property] > b[property] ? 1 : 0;
  };
};
