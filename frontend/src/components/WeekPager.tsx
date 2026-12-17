import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { formatWeek } from "../labels";

export function WeekPager({
  weekStart,
  previousWeek,
  nextWeek,
  onChange,
}: {
  weekStart: string;
  previousWeek: string;
  nextWeek: string;
  onChange: (weekStart: string) => void;
}) {
  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
      <Button variant="text" onClick={() => onChange(previousWeek)}>
        Vorwoche
      </Button>
      <Typography variant="h6">{formatWeek(weekStart)}</Typography>
      <Button variant="text" onClick={() => onChange(nextWeek)}>
        Folgewoche
      </Button>
    </Stack>
  );
}
