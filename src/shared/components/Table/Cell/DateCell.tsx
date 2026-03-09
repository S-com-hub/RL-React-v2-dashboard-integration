import { Badge } from "react-bootstrap";

function DateCell(props: any) {
  const cellValue = props.valueFormatted ? props.valueFormatted : props.value;

  let styledBadge;

  if (cellValue == "12/30/2100" || cellValue == "12/31/2100") {
    styledBadge = (
      <Badge bg="warning" text="dark">
        Life Time
      </Badge>
    );
  } else {
    styledBadge = (
      <>
        {cellValue}
      </>
    );
  }

  return <span>{styledBadge}</span>;
}

export default DateCell;
