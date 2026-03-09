import React from "react";
import { Container } from "react-bootstrap";
import MyInventory from "./MyInventory";

interface MyInventoryPageProps {}

interface MyInventoryPageState {}

class OrderHistoryPage extends React.Component<
MyInventoryPageProps,
MyInventoryPageState
> {
  constructor(props: MyInventoryPageProps) {
    super(props);
    this.state = {};
  }
  render() {
    return (
      <Container fluid>
        <MyInventory  />
      </Container>
    );
  }
}

export default OrderHistoryPage;
