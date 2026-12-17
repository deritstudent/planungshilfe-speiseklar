import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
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
import { Link as RouterLink } from "react-router-dom";
import { api, messageOf } from "../api";
import { useAuth } from "../auth";
import { AllergenList } from "../components/AllergenList";
import { WeekPager } from "../components/WeekPager";
import { DAYS, SLOTS } from "../labels";
import type { Allergen, PlanEntry, Recipe, WeekPlan } from "../types";
import { useWeek } from "../useWeek";

export function PlanPage() {
  const { session } = useAuth();
  const token = session?.token ?? null;
  const canEdit = session?.user.role === "kitchen";
  const { plan, setPlan, error, loading, setWeekStart } = useWeek();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [catalog, setCatalog] = useState<Allergen[]>([]);
  const [draft, setDraft] = useState<PlanEntry[]>([]);
  const [info, setInfo] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    api<Recipe[]>("/api/recipes", token).then(setRecipes).catch(() => undefined);
    api<Allergen[]>("/api/allergens", token).then(setCatalog).catch(() => undefined);
  }, [token]);

  useEffect(() => {
    if (plan) setDraft(plan.entries);
  }, [plan]);

  async function save(entries: Array<{ weekday: number; slot: PlanEntry["slot"]; recipeId: number }>) {
    if (!token || !plan) return;
    setSaving(true);
    setFormError(null);
    setInfo(null);
    try {
      const updated = await api<WeekPlan>(`/api/weeks/${plan.weekStart}`, token, {
        method: "PUT",
        body: JSON.stringify({ entries }),
      });
      setPlan(updated);
      setInfo("Plan gespeichert.");
    } catch (reason) {
      setFormError(messageOf(reason));
    } finally {
      setSaving(false);
    }
  }

  async function fillWeek() {
    if (recipes.length === 0) return;
    const entries = [];
    for (let weekday = 0; weekday < 5; weekday += 1) {
      for (const slot of SLOTS) {
        entries.push({ weekday, slot: slot.id, recipeId: recipes[0].id });
      }
    }
    await save(entries);
  }

  return (
    <Stack gap={2}>
      <Typography variant="h5" component="h1">
        Wochenplan
      </Typography>
      <Typography color="text.secondary">
        Ein Speiseplan für die ganze Einrichtung. Konflikte entstehen aus der Schnittmenge von Gericht und Kind.
      </Typography>
      {error ? <Alert severity="error">{error}</Alert> : null}
      {formError ? <Alert severity="error">{formError}</Alert> : null}
      {info ? <Alert severity="success">{info}</Alert> : null}
      {!canEdit ? (
        <Alert severity="info">Die Gruppenleitung sieht den Plan, ändert ihn aber nicht.</Alert>
      ) : null}
      {plan ? (
        <WeekPager
          weekStart={plan.weekStart}
          previousWeek={plan.previousWeek}
          nextWeek={plan.nextWeek}
          onChange={setWeekStart}
        />
      ) : null}
      {plan && plan.conflicts.length > 0 ? (
        <Alert severity="warning" action={<Button component={RouterLink} to="/konflikte">Konflikte öffnen</Button>}>
          {plan.conflicts.length} Konflikte in dieser Woche
        </Alert>
      ) : null}
      {loading ? <Typography>Plan wird geladen …</Typography> : null}
      {plan && draft.length === 0 && !loading ? (
        <Stack gap={1}>
          <Typography>Für diese Woche ist noch kein Plan gespeichert.</Typography>
          {canEdit ? (
            <Button variant="contained" onClick={fillWeek} disabled={saving || recipes.length === 0}>
              Woche mit dem ersten Gericht anlegen
            </Button>
          ) : null}
        </Stack>
      ) : null}
      {plan && draft.length > 0 ? (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Mahlzeit</TableCell>
              {DAYS.map((day) => (
                <TableCell key={day}>{day}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {SLOTS.map((slot) => (
              <TableRow key={slot.id}>
                <TableCell>{slot.label}</TableCell>
                {DAYS.map((_, weekday) => {
                  const entry = draft.find((item) => item.weekday === weekday && item.slot === slot.id);
                  const recipe = recipes.find((item) => item.id === entry?.recipeId);
                  const hasConflict = plan.conflicts.some(
                    (conflict) => conflict.weekday === weekday && conflict.slot === slot.id,
                  );
                  return (
                    <TableCell key={weekday} sx={{ bgcolor: hasConflict ? "warning.light" : undefined, verticalAlign: "top" }}>
                      <TextField
                        select
                        size="small"
                        fullWidth
                        disabled={!canEdit}
                        value={entry?.recipeId ?? ""}
                        onChange={(event) => {
                          const recipeId = Number(event.target.value);
                          const chosen = recipes.find((item) => item.id === recipeId);
                          setDraft((current) =>
                            current.map((item) =>
                              item.weekday === weekday && item.slot === slot.id
                                ? { ...item, recipeId, recipeTitle: chosen?.title ?? item.recipeTitle }
                                : item,
                            ),
                          );
                        }}
                      >
                        {recipes.map((item) => (
                          <MenuItem key={item.id} value={item.id}>
                            {item.title}
                          </MenuItem>
                        ))}
                      </TextField>
                      <BoxSpacer allergens={recipe?.allergens ?? []} catalog={catalog} />
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : null}
      {canEdit && draft.length > 0 ? (
        <Button
          variant="contained"
          disabled={saving}
          onClick={() =>
            save(draft.map((entry) => ({ weekday: entry.weekday, slot: entry.slot, recipeId: entry.recipeId })))
          }
          sx={{ alignSelf: "flex-start" }}
        >
          Plan speichern
        </Button>
      ) : null}
    </Stack>
  );
}

function BoxSpacer({ allergens, catalog }: { allergens: string[]; catalog: Allergen[] }) {
  return (
    <Stack sx={{ mt: 1 }}>
      <AllergenList codes={allergens} catalog={catalog} />
    </Stack>
  );
}
