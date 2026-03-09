export const toTitleCase=(str:any)=> {
  if(str) {
    return str.replace(
      /\w\S*/g,
      function(txt:any) {
        return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
      }
    );
  } else {
    return str;
  }
}
