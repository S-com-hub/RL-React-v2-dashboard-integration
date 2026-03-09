import React from "react";
import {Container} from "react-bootstrap";
import FlyerPreview from "../../components/FlyerPreview/FlyerPreview";

class FlyerPreviewPage extends React.Component<any, any>{
  render() {
    return (
      <Container fluid>
        <FlyerPreview />
      </Container>
    )
  }
}

export default FlyerPreviewPage;