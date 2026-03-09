import * as React from "react";
import { Routes, Route } from "react-router-dom";
import { withRouter } from "../../hoc/withRouter/withRouter";
// redux
import { connect } from "react-redux";
import { createStructuredSelector } from "reselect";


const Announcement = React.lazy(
  () => import("../pages/Announcement/Announcement")
);

const AnnouncementList = React.lazy(
  () => import("../pages/Announcement/AnnouncementList")
);

interface AnnouncementContainerProps {}

interface AnnouncementContainerState {}

class AnnouncementContainer extends React.Component<
  AnnouncementContainerProps,
  AnnouncementContainerState
> {
  state = {};
  render() {
    return (
      <Routes>
        <Route path="/manage-announcement/:id" element={<Announcement />} />
        <Route path="/" element={<AnnouncementList />} />
      </Routes>
    );
  }
}

const mapStateToProps = createStructuredSelector({});

export default withRouter(connect(mapStateToProps)(AnnouncementContainer));
