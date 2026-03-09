import * as React from "react";
import { styled, useTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import Toolbar from "@mui/material/Toolbar";
import List from "@mui/material/List";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import { ArrowLeft } from "react-bootstrap-icons";
import { useLocation, useNavigate } from "react-router-dom";

import { DrawerAdminData,  DrawerAffiliateData, DrawerData } from "./DrawerData";
// redux
import { useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import { AuthState } from "../../../redux/auth/auth.reducer";
import { toggleWebLocation } from "../../../redux/user/user.actions";
import { AffiliateStatus } from '../../../enums/affiliate-status.enum';
import { AffiliateTier } from '../../../enums/affiliate-tier.enum';

const drawerWidth = 220;

const Main = styled("main", { shouldForwardProp: (prop) => prop !== "open" })<{
  open?: boolean;
}>(({ theme, open }) => ({
  flexGrow: 1,
  padding: theme.spacing(3),
  transition: theme.transitions.create("margin", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  marginLeft: `-${drawerWidth}px`,
  ...(open && {
    transition: theme.transitions.create("margin", {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
    marginLeft: 0,
  }),
}));

const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  padding: theme.spacing(0, 1),
  // necessary for content to be below app bar
  ...theme.mixins.toolbar,
  justifyContent: "flex-end",
}));

interface DrawerLeftProps {
  children?: React.ReactNode;
  type?: any;
}

const DrawerLeft: React.FunctionComponent<DrawerLeftProps> = ({
  children,
  type,
}) => {
  // state
  const authState: AuthState = useSelector((state: RootState) => state.auth);
  const selectedWebLocation: string = useSelector(
    (state: RootState) => state.user.webLocation
  );
  // navigate
  const navigate = useNavigate();
  const theme = useTheme();
  const location = useLocation();
  // useState
  const [open, setOpen] = React.useState(true);
  const [changeState, setChangeState] = React.useState("");
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  React.useEffect(() => {
    let pathURL = window.location.href.substring(window.location.href.lastIndexOf("/"))
    let pathURLAdmin = location.pathname.split("/")
    toggleWebLocation(pathURLAdmin[2])
    
    switch (pathURL) {
      case "/dashboard":
        setSelectedIndex(0)
        break;
      case "/order-history":
        setSelectedIndex(1)
        break;
      case "/update-profile":
        setSelectedIndex(2)
        break;
      case "/my-inventory":
        setSelectedIndex(3)
        break;
      case "/register-affiliate":
      case "/affiliate-dashboard":
        setSelectedIndex(4)
        break;
      case "/profile":
        setSelectedIndex(1)
        break;
      //
      default: setSelectedIndex(0)
    }
    switch (pathURLAdmin[2]) {
      case "admin-dashboard":
        setSelectedIndex(0)
        break;
      case "advertisements":
        setSelectedIndex(1)
        break;
      case "discount-codes":
        setSelectedIndex(2)
        break;
      case "distance-charges":
        setSelectedIndex(3)
        break;
      case "manage-users":
        setSelectedIndex(4)
        break;
      case "manage-packages":
        setSelectedIndex(5)
        break;
      case "manage-services":
        setSelectedIndex(6)
        break;
      case "announcement":
        setSelectedIndex(7)
        break;
      case "admin-update":
        setSelectedIndex(8)
        break;
      // default: setSelectedIndex(0)

    }
  }, [selectedWebLocation]);
  // methods
  const handleListItemClick = (event, index, item) => {
    setSelectedIndex(index);
    navigate(`${item.path}`);
  };
  const handleDrawerOpen = () => {
    // console.log(authState);
    setOpen(true);
  };

  const advertiseAffiliateProgram = false;
  const getLinkVisibility = (path, affiliate) => {
    if (path === "/register-affiliate") {
      return affiliate && affiliate.affiliate_status != AffiliateStatus.unregistered ? false : advertiseAffiliateProgram;
    } else if (path === "/affiliate-dashboard") {
      return affiliate && affiliate.affiliate_status != AffiliateStatus.unregistered;
    } else {
      return true;
    }
  }
  const getAffiliateStyle = (affiliate) => {
    let result = {};
    if (affiliate) {
      if(affiliate.status == AffiliateStatus.inactive) {
        result['color'] = 'darkgray';
      } else if(affiliate.milestone == AffiliateTier.normal) {
        result['color'] = 'black';
      } else if(affiliate.milestone == AffiliateTier.bronze) {
        result['color'] = 'saddlebrown';
      } else if(affiliate.milestone == AffiliateTier.silver) {
        result['color'] = 'silver';
      } else if(affiliate.milestone == AffiliateTier.gold) {
        result['color'] = 'gold';
      }
    } else {
      result['display'] = 'none';
    }
    return result;
  }

  const getItemStyle = (isSelected, path, affiliate) => {
    let result = {};
    if (isSelected) {
        result['backgroundColor'] = "RGB(255,152,0,0.7)";
    }
    return result;
  }

  const getItemTooltip = (path) => {
    switch(path) {
      case '/register-affiliate': return "Get paid to refer customers to us! Sign up now!"
      case '/affiliate-dashboard': return "View your affiliate earnings and stats here.";
      default: return "";
    }
  }
  const getTextStyle = (path, affiliate) => {
    let result = {};
    if(path === '/register-affiliate' && (!affiliate || affiliate.affiliate_status === AffiliateStatus.unregistered)) {
      result['fontWeight'] = 'bold';
      result['color'] = 'red';
    }
    if(path === '/affiliate-dashboard') {
      return getAffiliateStyle(affiliate);
    }
    return result;
  }
  const handleDrawerClose = () => {
    setOpen(false);
  };
  return (
    <Box sx={{ display: "flex" }}>
      {authState.isLoggedIn && (
        <>
          <div className="rl-sidebar-content-section">
            <Toolbar>
              <IconButton
                color="inherit"
                aria-label="open drawer"
                onClick={handleDrawerOpen}
                edge="start"
                sx={{ mr: 2, ...(open && { display: "none" }) }}
              >
                <MenuIcon />
              </IconButton>
            </Toolbar>

            <Drawer
              sx={{
                width: drawerWidth,
                flexShrink: 0,
                "& .MuiDrawer-paper": {
                  width: drawerWidth,
                  boxSizing: "border-box",
                },
              }}
              variant="persistent"
              anchor="left"
              open={open}
            >
              <DrawerHeader>
                <IconButton onClick={handleDrawerClose}>
                  {theme.direction === "ltr" ? (
                    <span>
                      <ArrowLeft className="mx-2" />
                      hide
                    </span>
                  ) : (
                    <ChevronRightIcon />
                  )}
                </IconButton>
              </DrawerHeader>

              <List className="rl-sidebar">
                {type === "admin" ? (
                  <>
                    {DrawerAdminData.map((item, index) => {
                      return (
                        <ListItem
                          key={index}
                          selected={selectedIndex === index}
                          style={{
                            backgroundColor:
                              selectedIndex === index && "RGB(255,152,0,0.7)",
                          }}
                          button
                          onClick={(event) =>
                            handleListItemClick(event, index, item)
                          }
                          className="active"
                        >
                          <ListItemIcon>{item.icon}</ListItemIcon>
                          <ListItemText primary={item.title} />
                        </ListItem>
                      );
                    })}
                  </>
                ) : (type === "affiliate" ? (
                  <>
                    {DrawerAffiliateData.map((item, index) => {
                      if (getLinkVisibility(item.path, authState.affiliate)) {
                        return (
                          <ListItem
                            key={index}
                            selected={selectedIndex === index}
                            style={getItemStyle(selectedIndex === index,item.path,authState.affiliate)}
                            button
                            title={getItemTooltip(item.path)}
                            onClick={(event) =>
                              handleListItemClick(event, index, item)
                            }
                            className="active"
                          >
                            <ListItemIcon>{item.icon}</ListItemIcon>
                            <ListItemText primary={item.title} primaryTypographyProps={{ style: getTextStyle(item.path,authState.affiliate) }}/>
                          </ListItem>
                        );
                      } else {
                        return null;
                      }
                    })}
                  </>
                ) : (
                  <>
                    {DrawerData.map((item, index) => {
                      if (getLinkVisibility(item.path, authState.affiliate)) {
                        return (
                          <ListItem
                            key={index}
                            selected={selectedIndex === index}
                            style={getItemStyle(selectedIndex === index,item.path,authState.affiliate)}
                            button
                            title={getItemTooltip(item.path)}
                            onClick={(event) =>
                              handleListItemClick(event, index, item)
                            }
                            className="active"
                          >
                            <ListItemIcon>{item.icon}</ListItemIcon>
                            <ListItemText primary={item.title} primaryTypographyProps={{ style: getTextStyle(item.path,authState.affiliate) }}/>
                          </ListItem>
                        );
                      } else {
                        return null;
                      }
                    })}
                  </>
                ))}
              </List>
              {/* <Divider /> */}
            </Drawer>
          </div>
        </>
      )}
      <Main
        open={open}
        className={authState.isLoggedIn ? "logged" : "logged-out"}
      >
        {/* <DrawerHeader /> */}
        {children}
      </Main>
    </Box>
  );
};

export default DrawerLeft;
