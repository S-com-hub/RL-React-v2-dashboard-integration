import React from "react";
import { Container } from "react-bootstrap";
import Appts from "./Appointment";

interface ApptsPageProps {}

interface ApptsPageState {}

class ApptsPage extends React.Component<
ApptsPageProps,
ApptsPageState
> {
  constructor(props: ApptsPageProps) {
    super(props);
    this.state = {};
  }
  render() {
    return (
      <Container fluid>
        <Appts/>
      </Container>
    );
  }
}

export default ApptsPage;


