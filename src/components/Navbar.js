import { Link } from "react-router-dom";
import { AppBar, Toolbar, Button, Typography, Box } from "@mui/material";
import { useAuth } from "../contexts/AuthContext";
import Notifications from "./Notifications";

const Navbar = () => {
  const { user, logout } = useAuth();
  const isAdmin = user && user.roles && user.roles.includes("ROLE_ADMIN");

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          <Link to="/" style={{ color: "white", textDecoration: "none" }}>
            SkillSwap
          </Link>
        </Typography>

        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          {user ? (
            <>
              {/* --- New Link for Dashboard Page --- */}
              <Button color="inherit" component={Link} to="/dashboard">
                Dashboard
              </Button>
              {isAdmin && (
                <Button color="inherit" component={Link} to="/admin">
                  Admin
                </Button>
              )}
              <Button color="inherit" component={Link} to="/find-match">
                Find a Match
              </Button>
              <Button color="inherit" component={Link} to="/profile">
                Profile
              </Button>
              <Button color="inherit" component={Link} to="/requests">
                Requests
              </Button>
              <Button color="inherit" component={Link} to="/sessions">
                Sessions
              </Button>
              <Notifications />
              <Button color="inherit" onClick={logout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button color="inherit" component={Link} to="/login">
                Login
              </Button>
              <Button color="inherit" component={Link} to="/register">
                Register
              </Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
