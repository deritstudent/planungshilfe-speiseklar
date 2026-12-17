import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Allergen } from "../types";

export function AllergenList({ codes, catalog }: { codes: string[]; catalog: Allergen[] }) {
  if (codes.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        keine
      </Typography>
    );
  }
  return (
    <Stack direction="row" gap={0.5} flexWrap="wrap" useFlexGap>
      {codes.map((code) => (
        <Chip
          key={code}
          size="small"
          variant="outlined"
          label={catalog.find((item) => item.code === code)?.label ?? code}
        />
      ))}
    </Stack>
  );
}
