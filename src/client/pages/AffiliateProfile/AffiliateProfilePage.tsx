import React from "react";
import { Col, Container, Row } from "react-bootstrap";
import { FormAffiliateProfile, AffiliateProfileSchema } from "./AffiliateProfileSchema";
import { AffiliateModel } from "../../../admin/models/AffiliateModel";
import AffiliateProfileForm from "./AffiliateProfileForm";

interface AffiliateProfilePageProps { 
    affiliate?: AffiliateModel;
}

interface AffiliateProfilePageState { }

class AffiliateProfilePage extends React.Component<
  AffiliateProfilePageProps,
  AffiliateProfilePageState
> {
  constructor(props: AffiliateProfilePageProps) {
    super(props);
    this.state = {};
  }
  render() {
    return (
      <Container fluid>
        <Row className="update-profile-row rl-update-profile">
          <AffiliateProfileForm affiliate={this.props.affiliate} />
        </Row>
      </Container>
    );
  }
}

export default AffiliateProfilePage;
