export const splitOnSpace = (data: string) => {
  const splitData = data.split(" ");
  const first = splitData[0];
  const last = splitData[splitData.length - 1];
  return [first, last];
};

export const formatName = (str: string) => {
  let strArr = str.split(" ");
  const newArr = [];
  strArr.forEach((element: any) => newArr.push(element));
  const first_name = newArr[0];
  const last_name = newArr.slice(1, newArr.length + 1).join(" ");

  return [first_name, last_name];
};

export const niceName = (name : string) => {
  if(name.includes('_')){
    const words = name.split('_');
    return words.map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  }
  else{
    return name.charAt(0).toUpperCase()+name.slice(1);
  }
}

export const firstName = (name: string): string => {
  if (!name) return "";
  let first = name.trim().split(" ")[0]; 
  if (first.includes('_')) {
    const parts = first.split('_');
    first = parts[0]; 
  }
  return first.charAt(0).toUpperCase() + first.slice(1);
}
