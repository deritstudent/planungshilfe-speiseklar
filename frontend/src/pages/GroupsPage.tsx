import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useEffect, useState } from "react";
import { api, messageOf } from "../api";
import { useAuth } from "../auth";
import { AllergenList } from "../components/AllergenList";
import type { Allergen, Group } from "../types";

export function GroupsPage() {
  const { session } = useAuth();
  const token = session?.token ?? null;
  const canEdit = session?.user.role === "kitchen";
  const [groups, setGroups] = useState<Group[]>([]);
  const [catalog, setCatalog] = useState<Allergen[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [groupId, setGroupId] = useState<number | "">("");
  const [label, setLabel] = useState("");
  const [allergens, setAllergens] = useState<string[]>([]);

  async function load() {
    if (!token) return;
    const [nextGroups, nextCatalog] = await Promise.all([
      api<Group[]>("/api/groups", token),
      api<Allergen[]>("/api/allergens", token),
    ]);
    setGroups(nextGroups);
    setCatalog(nextCatalog);
    setGroupId((current) => current || nextGroups[0]?.id || "");
  }

  useEffect(() => {
    load().catch((reason: unknown) => setError(messageOf(reason)));
  }, [token]);

  async function createChild() {
    if (!token || groupId === "") return;
    setError(null);
    try {
      await api("/api/children", token, {
        method: "POST",
        body: JSON.stringify({ groupId, label, allergens }),
      });
      setOpen(false);
      setLabel("");
      setAllergens([]);
      await load();
    } catch (reason) {
      setError(messageOf(reason));
    }
  }

  async function remove(id: number) {
    if (!token || !window.confirm("Eintrag löschen?")) return;
    setError(null);
    try {
      await api(`/api/children/${id}`, token, { method: "DELETE" });
      await load();
    } catch (reason) {
      setError(messageOf(reason));
    }
  }

  return (
    <Stack gap={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5" component="h1">
          Gruppen
        </Typography>
        {canEdit ? (
          <Button variant="contained" onClick={() => setOpen(true)}>
            Kind anlegen
          </Button>
        ) : null}
      </Stack>
      <Typography color="text.secondary">
        Die Bezeichnungen sind anonym. In den Beispieldaten gibt es keine echten Namen.
      </Typography>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Stack direction={{ xs: "column", md: "row" }} gap={2}>
        {groups.map((group) => (
          <Paper key={group.id} sx={{ p: 2, flex: 1 }}>
            <Typography variant="h6" gutterBottom>
              {group.name}
            </Typography>
            <Stack gap={1.5}>
              {group.children.map((child) => (
                <Stack key={child.id} direction="row" justifyContent="space-between" gap={1} alignItems="center">
                  <Stack gap={0.5}>
                    <Typography>{child.label}</Typography>
                    <AllergenList codes={child.allergens} catalog={catalog} />
                  </Stack>
                  {canEdit ? (
                    <Button color="inherit" onClick={() => remove(child.id)}>
                      Löschen
                    </Button>
                  ) : null}
                </Stack>
              ))}
            </Stack>
          </Paper>
        ))}
      </Stack>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth>
        <DialogTitle>Kind anlegen</DialogTitle>
        <DialogContent>
          <Stack gap={2} sx={{ pt: 1 }}>
            <TextField select label="Gruppe" value={groupId} onChange={(event) => setGroupId(Number(event.target.value))}>
              {groups.map((group) => (
                <MenuItem key={group.id} value={group.id}>
                  {group.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Bezeichnung"
              value={label}
              placeholder="Kind E"
              onChange={(event) => setLabel(event.target.value)}
            />
            <TextField
              select
              label="Allergene"
              value={allergens}
              slotProps={{ select: { multiple: true } }}
              onChange={(event) => {
                const value = event.target.value;
                setAllergens(typeof value === "string" ? value.split(",") : value);
              }}
            >
              {catalog.map((item) => (
                <MenuItem key={item.code} value={item.code}>
                  {item.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Abbrechen</Button>
          <Button variant="contained" onClick={createChild}>
            Speichern
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
