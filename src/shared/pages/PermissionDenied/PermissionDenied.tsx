import { Dispatch } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../../../redux/auth/auth.actions";
import CustomButton from "../../components/Button/CustomButton";

interface PermissionDeniedPageProps { }

const PermissionDeniedPage: React.FunctionComponent<
  PermissionDeniedPageProps
> = () => {
  let navigate = useNavigate();
  const dispatch: Dispatch<any> = useDispatch();
  const handleBackToHome = () => {
    dispatch(logout())
    navigate("/logged-out");
  }
  return (
    <>
      <h1>Permission Denied Page !</h1>
      <CustomButton onClick={() => { handleBackToHome() }}>Redirect to Login</CustomButton>
    </>
  );
};

export default PermissionDeniedPage;
