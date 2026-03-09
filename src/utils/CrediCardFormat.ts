//   },
const formatCreditCard = async (cardList) => {
  const list:any = [];

  cardList&&cardList.forEach((card: any) => {
    list.push({
      customer_id: card.customer_id,
      description: card.description,
      first_name: card.first_name,
      last_name: card.last_name,
      id: card.id,
      is_primary: card.is_primary,
    });
  });

  return list;
};

export const creditCardFormat = async (carList) => {
  return formatCreditCard(carList);
};
