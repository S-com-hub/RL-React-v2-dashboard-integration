import { Figure } from "react-bootstrap";
function AvatarCell(props: any) {
  let cellValue =
    "https://rocket-staging.s3.us-west-1.amazonaws.com/20138f450cc809a82889b0c04cead9f9.png";
  if (props.row.values.inventory_item_has_photo) {
    cellValue = props.row.values.inventory_item_has_photo;
  } else if (props.row.values.profilePhoto) {
    cellValue = props.row.values.profilePhoto;
  }

  return (
    <>
      {cellValue ? (
        <>
          <Figure className="rl-profile-photo">
            <div className={"text-center fs-3"}>
              {props.row.values.description}
            </div>
            <Figure.Image
              className="avatar__image"
              src={cellValue}
              fluid
              roundedCircle
            />
          </Figure>
        </>
      ) : null}
    </>
  );
}
export default AvatarCell;
