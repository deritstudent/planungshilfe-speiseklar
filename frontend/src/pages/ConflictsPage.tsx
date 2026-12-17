import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../auth";
import { AllergenList } from "../components/AllergenList";
import { WeekPager } from "../components/WeekPager";
import { DAYS, SLOTS } from "../labels";
import type { Allergen } from "../types";
import { useWeek } from "../useWeek";

export function ConflictsPage() {
  const { session } = useAuth();
  const { plan, error, loading, setWeekStart } = useWeek();
  const [catalog, setCatalog] = useState<Allergen[]>([]);

  useEffect(() => {
    if (!session) return;
    api<Allergen[]>("/api/allergens", session.token).then(setCatalog).catch(() => undefined);
  }, [session]);

  return (
    <Stack gap={2}>
      <Typography variant="h5" component="h1">
        Konflikte
      </Typography>
      <Typography color="text.secondary">
        Planungshilfe für die fiktive Einrichtung. Die Liste ersetzt keine Rezeptprüfung und keine rechtliche Bewertung.
      </Typography>
      {error ? <Alert severity="error">{error}</Alert> : null}
      {plan ? (
        <WeekPager
          weekStart={plan.weekStart}
          previousWeek={plan.previousWeek}
          nextWeek={plan.nextWeek}
          onChange={setWeekStart}
        />
      ) : null}
      {loading ? <Typography>Konflikte werden geladen …</Typography> : null}
      {plan && plan.conflicts.length === 0 && !loading ? (
        <Alert severity="success">In dieser Woche gibt es keinen Konflikt.</Alert>
      ) : null}
      {plan && plan.conflicts.length > 0 ? (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Tag</TableCell>
              <TableCell>Mahlzeit</TableCell>
              <TableCell>Gericht</TableCell>
              <TableCell>Gruppe</TableCell>
              <TableCell>Kind</TableCell>
              <TableCell>Schnittmenge</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {plan.conflicts.map((conflict) => (
              <TableRow key={`${conflict.weekday}-${conflict.slot}-${conflict.childId}`}>
                <TableCell>{DAYS[conflict.weekday]}</TableCell>
                <TableCell>{SLOTS.find((slot) => slot.id === conflict.slot)?.label}</TableCell>
                <TableCell>{conflict.recipeTitle}</TableCell>
                <TableCell>{conflict.groupName}</TableCell>
                <TableCell>{conflict.childLabel}</TableCell>
                <TableCell>
                  <AllergenList codes={conflict.allergens} catalog={catalog} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : null}
    </Stack>
  );
}
