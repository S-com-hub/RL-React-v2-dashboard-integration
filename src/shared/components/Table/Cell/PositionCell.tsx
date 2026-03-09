function PositionCell(props: any) {
  const cellValue = props.valueFormatted ? props.valueFormatted : props.value;

  let styledBadge;

  switch (cellValue) {
    case 2:
    case "center":
      styledBadge = (
        <>
          <button className="btn rl-positoin-btn">L</button>
          <button
            style={{ backgroundColor: "yellow", color: "black" }}
            className="btn rl-positoin-btn active"
          >
            C
          </button>
          <button className="btn rl-positoin-btn">R</button>
        </>
      );
      break;

    case 3:
    case "right":
      styledBadge = (
        <>
          <button className="btn rl-positoin-btn">L</button>
          <button className="btn rl-positoin-btn">C</button>
          <button
            className="btn rl-positoin-btn"
            style={{ backgroundColor: "red", color: "white" }}
          >
            R
          </button>
        </>
      );
      break;
    case 1:
    case "left":
      styledBadge = (
        <>
          <button
            className="btn rl-positoin-btn"
            style={{ backgroundColor: "green", color: "white" }}
          >
            L
          </button>
          <button className="btn rl-positoin-btn">C</button>
          <button className="btn rl-positoin-btn">R</button>
        </>
      );
      break;

    default:
      styledBadge = null;
  }

  return <div>{styledBadge}</div>;
}

export default PositionCell;
