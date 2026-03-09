import { Navigate, Outlet } from "react-router-dom";
import { LoginType } from "../../../enums/login-type.enum";

const useAuth = () => {
  let user: any;
  const _user = localStorage.getItem("user");

  if (_user) {
    user = JSON.parse(_user);
    // console.log("user", user.user);
  }
  if(!user) {
    return {
      auth: false,
      role: null,
    };
  } else if (user.login_type == LoginType.admin) {
    return {
      auth: true,
      role: user.admin.admin_roles[0].role,
    };
  } else if(user.login_type == LoginType.affiliate) {
    return {
      auth: true,
      role: "user",
    };
  } else if (user.login_type == LoginType.customer) {
    return {
      auth: true,
      role: "user",
    };
  } else {
    return {
      auth: false,
      role: null,
    };
  }
};

//protected Route state
type ProtectedRouteType = {
  roleRequired?: "owner" | "admin" | "user" | "super_admin";
};

const ProtectedRoutes = (props: any) => {
  const { auth, role } = useAuth();

  //if the role required is there or not
  if (props.roleRequired) {
    // console.log(role, "roles");
    return auth ? (
      props.roleRequired.includes(role) ? (
        <Outlet />
      ) : (
        <Navigate to="/denied" />
      )
    ) : (
      <Navigate to="/login" />
    );
  } else {
    return auth ? <Outlet /> : <Navigate to="/login" />;
  }
};

export default ProtectedRoutes;
