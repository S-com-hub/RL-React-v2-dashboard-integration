export const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export const convertToFloatUSD = (number, locale = "en-US", currency = "USD") => {
  const instance = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  });
  const roundedValue = instance
    .formatToParts(number)
    .filter((part) => !["currency", "group"].includes(part.type))
    .reduce((acc, part) => `${acc}${part.value}`, "")
    .replace(/,/g, ".");
  // then just parse it as a float
  return [instance.format(number), "->", parseFloat(roundedValue)];
};
