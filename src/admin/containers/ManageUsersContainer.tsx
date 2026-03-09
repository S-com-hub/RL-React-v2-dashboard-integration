import * as React from "react";
import { connect } from "react-redux";
import { Routes, Route } from "react-router-dom";
import { createStructuredSelector } from "reselect";
import { withRouter } from "../../hoc/withRouter/withRouter";
import { selectAgentsList, selectBrokerageList, selectTitleCompanyList } from "../../redux/user/user.selectors";
import { UserProfileModel } from "../../shared/model/UserProfile";
import { TitleCompanyModel } from "../models/TitleCompany";
import UserList from "../pages/ManageUsers/UserList";



const UserProfile = React.lazy(
  () => import("../pages/ManageUsers/UserProfile/UpdateProfileForm")
);

interface ManageUsersContainerProps {
  agentList: UserProfileModel[]
  brokerageList: UserProfileModel[]
  titleCompanyList: TitleCompanyModel[]
}

interface ManageUsersContainerState {
  titles: string[];
}

class ManageUsersContainer extends React.Component<
  ManageUsersContainerProps,
  ManageUsersContainerState
> {
  state = {
    titles: ["Brokerage", "Title Company"],

  };
  render() {
    return (
      <Routes>
        <Route
          path="/manage-user/:id"
          element={<UserProfile />}
        />
        <Route
          path="/*"
          element={
            <UserList
              userData={this.props.agentList}
              brokerageData={this.props.brokerageList}
              titleCompanyData={this.props.titleCompanyList}
            />
          }
        />
        <Route
          path="/manage-brokerage/:id"
          element={<UserProfile />}
        />
        <Route
          path="/manage-title-company/:id"
          element={<UserProfile />}
        />
        <Route
          path="/create-user/:id/:formType"
          element={
            <UserProfile />
          }
        />
      </Routes>
    );
  }
}
const mapStateToProps = createStructuredSelector({
  agentList: selectAgentsList,
  brokerageList: selectBrokerageList,
  titleCompanyList: selectTitleCompanyList,
});
export default withRouter(connect(mapStateToProps)(ManageUsersContainer));

