
function RoleCell(props: any) {
  const cellValue = props.valueFormatted ? props.valueFormatted : props.value;

  let styledBadge;

  switch (cellValue) {
    case "super_admin":
      styledBadge = "Super Admin";

      break;

    case "admin":
      styledBadge = "Admin";

      break;

    default:
      styledBadge = null;
  }

  return <span>{styledBadge}</span>;
}

export default RoleCell;
