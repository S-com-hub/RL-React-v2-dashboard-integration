import * as React from "react";
import { Container } from "react-bootstrap";
import PropertyDetail from "./PropertyDetailForm";
import ScrollToTop from "../../../shared/components/ScrollToTop/ScrollToTop";

interface PropertyDetailPageProps {}

const PropertyDetailPage: React.FunctionComponent<
  PropertyDetailPageProps
> = () => {
  return (
    <Container className="rl-proertydetails-container" >
      <ScrollToTop/>
      <PropertyDetail />
    </Container>
  );
};

export default PropertyDetailPage;
