import { Badge } from "react-bootstrap";
import { toTitleCase } from "../../../../utils/TitleCase";
import { humanize } from "../../../../utils/TextFormat";

function StatusCell(props: any) {
    const cellValue = props.valueFormatted ? props.valueFormatted : props.value;

    let styledBadge;

    switch (cellValue) {
        case "Luxury":
        case "luxury":
            styledBadge = (
                <Badge bg="warning" text="dark">
                    {toTitleCase(cellValue)}
                </Badge>
            );
            break;

        case "Recurring":
        case "recurring":
            styledBadge = (
                <Badge bg="light" text="white">
                    {toTitleCase(cellValue)}
                </Badge>
            );
            break;
        case "One Time":
        case "one time":
            styledBadge = (
                <Badge bg="light" text="dark">
                    {toTitleCase(cellValue)}
                </Badge>
            );
            break;
        case "1":
        case 1:
            styledBadge = (
                <Badge className="rl-badge">
                    Recurring
                </Badge>
            );
            break;
        case "0":
        case 0:
            styledBadge = (
                <Badge className="rl-badge">
                    One Time
                </Badge>
            );
            break;
        case "Rejected":
            styledBadge = (
                <Badge bg="danger" text="light">
                    {toTitleCase(cellValue)}
                </Badge>
            );
            break;
        case "Active":
        case "active":
            styledBadge = (
                <Badge bg="success" text="light">
                    {toTitleCase(cellValue)}
                </Badge>
            );
            break;
        case "Inactive":
        case "inactive":
            styledBadge = (
                <Badge bg="secondary" text="light">
                    {toTitleCase(cellValue)}
                </Badge>
            );
            break;
        case "Unknown":
        case "unknown":
            styledBadge = (
                <Badge bg="dark" text="light">
                    {toTitleCase(cellValue)}
                </Badge>
            );
            break;
        case "Normal":
        case "normal":
            styledBadge = (
                <Badge bg="" style={{ backgroundColor: "black"}} text="light">
                    {toTitleCase(cellValue)}
                </Badge>
            );
            break;
        case "Bronze":
        case "bronze":
            styledBadge = (
                <Badge bg="" style={{ backgroundColor: "saddlebrown"}} text="light">
                    {toTitleCase(cellValue)}
                </Badge>
            );
            break;
        case "Silver":
        case "silver":
            styledBadge = (
                <Badge bg="" style={{ backgroundColor: "silver"}} text="dark">
                    {toTitleCase(cellValue)}
                </Badge>
            );
            break;
        case "Gold":
        case "gold":
            styledBadge = (
                <Badge bg="" style={{ backgroundColor: "gold"}} text="dark">
                    {toTitleCase(cellValue)}
                </Badge>
            );
            break;        
        case "earned":
            styledBadge = (
                <Badge bg="" text="light" style={{ backgroundColor: "#4caf50" }}>
                    {humanize(cellValue)}
                </Badge>
            );
            break;  
        case "new":
        case "registered":
        case "order_placed":
        case "first_order":
        case "second_order":
        case "third_order":
        case "fourth_order":
        case "qualified":
        case "completed":
            styledBadge = (
                <Badge bg="primary" text="light">
                    {humanize(cellValue)}
                </Badge>
            );
            break;  
        case "used":
        case "expired":
        case "unqualified":
        case "transfer_in":
            styledBadge = (
                <Badge bg="danger" text="light">
                    {humanize(cellValue)}
                </Badge>
            );
            break;  
        case "transfer_out":
            styledBadge = (
                <Badge bg="danger" text="light">
                    {humanize(cellValue)}
                </Badge>
            );
            break;  
        case "adjustment":
            styledBadge = (
                <Badge bg="warning" text="dark">
                    {humanize(cellValue)}
                </Badge>
            );
            break;  
        case "suspended":
        case "revoked":
            styledBadge = (
                <Badge bg="danger" text="light">
                    {humanize(cellValue)}
                </Badge>
            );
            break;  
        case "Pending":
            styledBadge = (
                <Badge bg="" style={{ backgroundColor: "#fa6209" }} text="light">
                    {toTitleCase(cellValue)}
                </Badge>
            );
            break;
        default:
            styledBadge = (
                <Badge bg="info" text="white">
                    {toTitleCase(cellValue)}
                </Badge>
            );
    }

    return <span>{styledBadge}</span>;
}

export default StatusCell;
