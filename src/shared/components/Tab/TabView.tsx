import * as React from "react";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import TabPanel from "./TabPanel";
import PricingCard from "../../../client/components/PricingCard/PricingCard";
import { Row } from "react-bootstrap";
import { PackageModel } from "../../model/Package";
import { useSelector } from "react-redux";
import { RootState } from "../../../redux/store";

interface TabViewProps {
  type?: string;
  tabs?: { show?: boolean; label?: string; other?: any; children?: any; pricingParams?: any }[];
  getTabIndex?: (index: number) => void;
  routeFrom?: any;
  selectedTab?: any;
  container?: boolean;
}

const TabView: React.FunctionComponent<TabViewProps> = ({
  tabs,
  type = "pricing",
  getTabIndex,
  selectedTab=0,
  routeFrom,
  container = true
}) => {
  const activePackage = useSelector(
    (state: RootState) => state.plan.selectedPlan
  );

  const [value, setValue] = React.useState(0);

  React.useEffect(()=>{
    setValue(selectedTab)
  },[selectedTab])

  React.useEffect(()=>{
    if(activePackage.package_type =='Luxury'){
      setValue(1)
    }

  },[activePackage])


  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
    if (typeof getTabIndex === 'function') {
      getTabIndex(newValue);
    }
  };
  const a11yProps = (index: number) => {
    return {
      id: `simple-tab-${index}`,
      "aria-controls": `simple-tabpanel-${index}`,
    };
  };

  return (
    <Box sx={{ width: "100%" }}>
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={value}
          onChange={handleChange}
          aria-label="basic tabs example"
          centered
        >
          {tabs?.map((tab, index) => {
            return <Tab key={index} label={tab.label} {...a11yProps(index)} />;
          })}
        </Tabs>
      </Box>

      {tabs?.map((tab, index) => {
        return (
          <TabPanel value={value} index={index} key={index} container={container}>
            {type === "pricing" ? (
              <Row className="pricingPlan rl-pricing-plans">
                <PricingCard data={tab.other} show={tab.show} params={tab.pricingParams} routeFrom={routeFrom} />
              </Row>
            ) : null}
            {tab.children ? tab.children : null}
          </TabPanel>
        );
      })}
    </Box>
  );
};

export default TabView;
