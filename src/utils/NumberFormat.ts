export  const formatNumberWithThousandSeparator = (number: string) => {
  const formattedNumber = number
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return formattedNumber;
};
  
export  const calculateIncreaser = (height: number) => {
  let fixed_value = 0.0060;

  let reduction = fixed_value * (height / 971)
  if(height<756){
    reduction=reduction+fixed_value+0.0006
  }
  return reduction;
};
