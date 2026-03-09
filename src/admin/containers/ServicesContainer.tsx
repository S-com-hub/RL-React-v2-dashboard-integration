import * as React from "react";
import { Route, Routes } from "react-router-dom";

const Service = React.lazy(() => import("../pages/Services/Service"));
const ServiceList = React.lazy(() => import("../pages/Services/ServiceList"));

interface ServiceContainerProps {}

interface ServiceContainerState {}

class ServiceContainer extends React.Component<
  ServiceContainerProps,
  ServiceContainerState
> {
  state = {};
  render() {
    return (
      <Routes>
        <Route path="/manage-service/:id" element={<Service />} />
        <Route path="/" element={<ServiceList />} />
      </Routes>
    );
  }
}

export default ServiceContainer;
