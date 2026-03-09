import React from "react";
import { Col, Container, Row } from "react-bootstrap";
import UpdateProfile from "./UpdateProfileForm";

interface UpdateProfilePageProps { }

interface UpdateProfilePageState { }

class UpdateProfilePage extends React.Component<
  UpdateProfilePageProps,
  UpdateProfilePageState
> {
  constructor(props: UpdateProfilePageProps) {
    super(props);
    this.state = {};
  }
  render() {
    return (
      <Container fluid>
        <Row className="update-profile-row rl-update-profile">
          <UpdateProfile />

        </Row>
      </Container>
    );
  }
}

export default UpdateProfilePage;
