import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Navigate, Route, BrowserRouter, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth";
import { AppShell } from "./components/AppShell";
import { ConflictsPage } from "./pages/ConflictsPage";
import { GroupsPage } from "./pages/GroupsPage";
import { LoginPage } from "./pages/LoginPage";
import { PlanPage } from "./pages/PlanPage";
import { RecipesPage } from "./pages/RecipesPage";
const theme = createTheme({
  palette: {
    primary: { main: "#1F4D3A" },
    secondary: { main: "#8C4A2F" },
    background: { default: "#F4F1EA" },
  },
  typography: {
    fontFamily: '"Segoe UI", "Helvetica Neue", Arial, sans-serif',
  },
  shape: { borderRadius: 8 },
});

function PrivateShell() {
  const { session } = useAuth();
  if (!session) return <Navigate to="/login" replace />;
  return <AppShell />;
}

function Start() {
  const { session } = useAuth();
  return <Navigate to={session ? "/plan" : "/login"} replace />;
}

export function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<PrivateShell />}>
              <Route path="/plan" element={<PlanPage />} />
              <Route path="/konflikte" element={<ConflictsPage />} />
              <Route path="/rezepte" element={<RecipesPage />} />
              <Route path="/gruppen" element={<GroupsPage />} />
            </Route>
            <Route path="*" element={<Start />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
