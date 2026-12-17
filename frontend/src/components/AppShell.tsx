import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import GroupsIcon from "@mui/icons-material/Groups";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { Outlet, Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { roleLabel } from "../labels";

const LINKS = [
  { to: "/plan", label: "Wochenplan", icon: <CalendarMonthIcon fontSize="small" /> },
  { to: "/konflikte", label: "Konflikte", icon: <WarningAmberIcon fontSize="small" /> },
  { to: "/rezepte", label: "Gerichte", icon: <MenuBookIcon fontSize="small" /> },
  { to: "/gruppen", label: "Gruppen", icon: <GroupsIcon fontSize="small" /> },
];

export function AppShell() {
  const { session, setSession } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar position="static" color="primary" elevation={0}>
        <Toolbar sx={{ gap: 2 }}>
          <Box sx={{ mr: 2 }}>
            <Typography variant="h6" component="div">
              Speiseklar
            </Typography>
            <Typography variant="caption">{session ? roleLabel(session.user.role) : ""}</Typography>
          </Box>
          <Stack direction="row" sx={{ flexGrow: 1 }}>
            {LINKS.map((link) => (
              <Button
                key={link.to}
                component={RouterLink}
                to={link.to}
                color="inherit"
                startIcon={link.icon}
                sx={{
                  borderBottom: location.pathname === link.to ? "2px solid white" : "2px solid transparent",
                  borderRadius: 0,
                }}
              >
                {link.label}
              </Button>
            ))}
          </Stack>
          <Button
            color="inherit"
            onClick={() => {
              setSession(null);
              navigate("/login");
            }}
          >
            Abmelden
          </Button>
        </Toolbar>
      </AppBar>
      <Box sx={{ maxWidth: 1100, mx: "auto", px: 2, py: 3 }}>
        <Outlet />
      </Box>
    </Box>
  );
}
