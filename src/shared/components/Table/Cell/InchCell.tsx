function InchCell(props: any) {
  const cellValue = props.cell.value;

  return (
    <>
      {cellValue ? (
        <>{cellValue}&Prime;</>
      ) : (
        <span className="text-muted"> - </span>
      )}
    </>
  );
}
export default InchCell;
