import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { api, messageOf } from "../api";
import { useAuth } from "../auth";
import type { SessionUser } from "../types";

export function LoginPage() {
  const { session, setSession } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("kueche");
  const [password, setPassword] = useState("kueche");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (session) return <Navigate to="/plan" replace />;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const result = await api<{ token: string; user: SessionUser }>("/api/auth/login", null, {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      setSession({ token: result.token, user: result.user });
      navigate("/plan");
    } catch (reason) {
      setError(messageOf(reason));
    } finally {
      setPending(false);
    }
  }

  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", px: 2 }}>
      <Paper sx={{ p: 4, width: "100%", maxWidth: 420 }}>
        <Stack component="form" gap={2} onSubmit={onSubmit}>
          <Typography variant="h4" component="h1">
            Speiseklar
          </Typography>
          <Typography color="text.secondary">
            Wochenplan der fiktiven Einrichtung Sonnenschein. Die Anmeldung gilt nur für diese Demo.
          </Typography>
          {error ? <Alert severity="error">{error}</Alert> : null}
          <TextField label="Benutzername" value={username} onChange={(event) => setUsername(event.target.value)} />
          <TextField
            label="Passwort"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Button type="submit" variant="contained" disabled={pending}>
            Anmelden
          </Button>
          <Typography variant="body2" color="text.secondary">
            Küchenleitung: kueche / kueche
            <br />
            Gruppenleitung: leitung / leitung
          </Typography>
        </Stack>
      </Paper>
    </Box>
  );
}
