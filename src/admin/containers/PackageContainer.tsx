import * as React from "react";
import { Route, Routes } from "react-router-dom";

const Package = React.lazy(() => import("../pages/Package/Plan"));
const CustomPackage = React.lazy(
  () => import("../pages/Package/CustomPlan")
);
const PackageList = React.lazy(() => import("../pages/Package/PlanList"));

interface PackageContainerProps {}

interface PackageContainerState {}

class PackageContainer extends React.Component<
  PackageContainerProps,
  PackageContainerState
> {
  constructor(props: PackageContainerProps) {
    super(props);
    this.state = {};
  }
  render() {
    return (
      <Routes>
        <Route
          path="/manage-package/custom-package"
          element={<CustomPackage />}
        />
        <Route path="/manage-package/:id" element={<Package />} />
        <Route path="/*" element={<PackageList />} />
      </Routes>
    );
  }
}

export default PackageContainer;
