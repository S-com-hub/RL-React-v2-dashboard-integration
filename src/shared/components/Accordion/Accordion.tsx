import * as React from "react";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Typography from "@mui/material/Typography";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CustomButton from "../Button/CustomButton";

import { ProductCodes } from "../../enums/product-code";
import { getProductData, getProductUrl } from "./ProductIcon";
import { Box } from "@mui/material";
import CameraIcon from "../Icons/Camera";

interface AccordionComponentProps {
  id?: number;
  code: string;
  name?: string;
  description?: string;
  price?: any;
  icon?: string;
  children?: React.ReactNode;
  onClick?: any;
  product?: any;
  showPrice?: boolean;
  more_information?: any;
  unit?:string
}

const AccordionComponent: React.FunctionComponent<AccordionComponentProps> = ({
  id,
  code,
  name,
  description,
  price,
  children,
  onClick,
  showPrice,
  more_information,
  unit="Flat Rate"
}) => {
  const [expanded, setExpanded] = React.useState<string | false>(false);
  const { icon } = getProductData(code as ProductCodes);

  const handleChange =
    (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
      setExpanded(isExpanded ? panel : false);
    };
  return (
    <div>
      <Accordion
        style={{ borderColor: "blue", borderWidth: 3, alignContent: "center" }}
        expanded={expanded === "panel" + id}
        onChange={handleChange("panel" + id)}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1bh-content"
          id="panel1bh-header"
        >
          <div className="row">
            {icon}
            <Typography
              className="col-3"
              sx={{
                color: "black",
                fontSize: 20,
                marginLeft: 5,
                alignContent: "center",
              }}
            >
              {name}
            </Typography>
            <Typography
              className="col-6"
              sx={{
                color: "black",
                fontSize: 15,
                alignContent: "center",
                marginLeft: 15,
              }}
            >
              {description}
            </Typography>
            {showPrice  && price > 0 && (
              <Typography
                className="col-2"
                sx={{ color: "blue", fontSize: 25, right: 100, marginLeft: 15 }}
              >
                {/* {"Starting from $" + price} */}
                {unit==="Flat Rate" ? `$${price}`:unit==="Each"?`$${price} each` :`starting from $${price}`}
              </Typography>
            )}
          </div>
        </AccordionSummary>
        <AccordionDetails
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            marginRight: 30,
          }}
        >
          <Typography sx={{ color: "black", fontSize: 15 }}>
            <div
              className="content"
              dangerouslySetInnerHTML={{ __html: more_information }}
            ></div>
          </Typography>
          <CustomButton
            type="submit"
            onClick={() =>
              (window.parent.location.href = getProductUrl(
                code as ProductCodes
              ))
            }
            className="rl-btn-primary"
          >
            See Sample
          </CustomButton>
        </AccordionDetails>
      </Accordion>
    </div>
  );
};

export default AccordionComponent;
