import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useEffect, useState } from "react";
import { api, messageOf } from "../api";
import { useAuth } from "../auth";
import { AllergenList } from "../components/AllergenList";
import type { Allergen, Recipe } from "../types";

export function RecipesPage() {
  const { session } = useAuth();
  const token = session?.token ?? null;
  const canEdit = session?.user.role === "kitchen";
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [catalog, setCatalog] = useState<Allergen[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [allergens, setAllergens] = useState<string[]>([]);

  async function load() {
    if (!token) return;
    const [nextRecipes, nextCatalog] = await Promise.all([
      api<Recipe[]>("/api/recipes", token),
      api<Allergen[]>("/api/allergens", token),
    ]);
    setRecipes(nextRecipes);
    setCatalog(nextCatalog);
  }

  useEffect(() => {
    load().catch((reason: unknown) => setError(messageOf(reason)));
  }, [token]);

  async function createRecipe() {
    if (!token) return;
    setError(null);
    try {
      await api("/api/recipes", token, {
        method: "POST",
        body: JSON.stringify({ title, description, allergens }),
      });
      setOpen(false);
      setTitle("");
      setDescription("");
      setAllergens([]);
      await load();
    } catch (reason) {
      setError(messageOf(reason));
    }
  }

  async function remove(recipe: Recipe) {
    if (!token || !window.confirm(`„${recipe.title}“ löschen?`)) return;
    setError(null);
    try {
      await api(`/api/recipes/${recipe.id}`, token, { method: "DELETE" });
      await load();
    } catch (reason) {
      setError(messageOf(reason));
    }
  }

  return (
    <Stack gap={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5" component="h1">
          Gerichte
        </Typography>
        {canEdit ? (
          <Button variant="contained" onClick={() => setOpen(true)}>
            Gericht anlegen
          </Button>
        ) : null}
      </Stack>
      {error ? <Alert severity="error">{error}</Alert> : null}
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Gericht</TableCell>
            <TableCell>Beschreibung</TableCell>
            <TableCell>Allergene</TableCell>
            {canEdit ? <TableCell /> : null}
          </TableRow>
        </TableHead>
        <TableBody>
          {recipes.map((recipe) => (
            <TableRow key={recipe.id}>
              <TableCell>{recipe.title}</TableCell>
              <TableCell>{recipe.description}</TableCell>
              <TableCell>
                <AllergenList codes={recipe.allergens} catalog={catalog} />
              </TableCell>
              {canEdit ? (
                <TableCell>
                  <Button color="inherit" onClick={() => remove(recipe)}>
                    Löschen
                  </Button>
                </TableCell>
              ) : null}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth>
        <DialogTitle>Gericht anlegen</DialogTitle>
        <DialogContent>
          <Stack gap={2} sx={{ pt: 1 }}>
            <TextField label="Name" value={title} onChange={(event) => setTitle(event.target.value)} />
            <TextField
              label="Beschreibung"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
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
          <Button variant="contained" onClick={createRecipe}>
            Speichern
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
