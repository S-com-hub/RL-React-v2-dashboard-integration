function PriceCell(props: any) {
  const cellValue = props.cell.value;
  //   const cellValue ={}
  return (
    <>
      {cellValue  ? (
        <>{Intl.NumberFormat("en-US").format(parseInt(cellValue))}</>
      ) : (
        <span className="text-muted"> - </span>
      )}
    </>
  );
}
export default PriceCell;
