import * as React from "react";
import { Route, Routes } from "react-router-dom";
const AdminUpdateProfile = React.lazy(() => import("../pages/AdminUpdateProfile/AdminUpdateProfile"));

interface UpdateAdminProfileContainerProps { }

interface UpdateAdminProfileContainerState { }

class UpdateAdminProfileContainer extends React.Component<
  UpdateAdminProfileContainerProps,
  UpdateAdminProfileContainerState
> {
  state = {};
  render() {
    return (
      <Routes>
        <Route path="/" element={<AdminUpdateProfile/>} />
      </Routes>
    );
  }
}

export default UpdateAdminProfileContainer;