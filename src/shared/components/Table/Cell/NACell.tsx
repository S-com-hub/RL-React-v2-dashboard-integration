function NACell(props: any) {
  const cellValue = props.cell.value;
  //   const cellValue ={}
  return (
    <>
      {cellValue ? <>{cellValue}</> : <span className="text-muted"> N/A</span>}
    </>
  );
}
export default NACell;
