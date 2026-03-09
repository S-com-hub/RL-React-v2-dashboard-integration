import * as React from "react";
import Box from "@mui/material/Box";
import { Container } from "react-bootstrap";

interface TabPanelProps {
  children?: any;
  index: number;
  value: number;
  container?: boolean;
}

const TabPanel: React.FunctionComponent<TabPanelProps> = ({
  index,
  value,
  children,
  container = true
}) => {
  if (value !== index) return null;
  const content = (
    <Box sx={{ p: 3 }}>
      <span>{children}</span>
    </Box>
  );
  const commonProps = {
    role: "tabpanel",
    id: `simple-tabpanel-${index}`,
    "aria-labelledby": `simple-tab-${index}`,
  };
  return container ? (
    <Container {...commonProps}>
      {content}
    </Container>
  ) : (
    <div {...commonProps}>
      {content}
    </div>
  );
};

export default TabPanel;
