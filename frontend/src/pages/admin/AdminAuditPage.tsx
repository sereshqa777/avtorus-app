import { Stack, Typography, Card, CardContent } from "@mui/material";
import { useAdminAuditQuery } from "../../store/api";

export function AdminAuditPage() {
  const { data, isLoading } = useAdminAuditQuery({ page: 1, pageSize: 50 });

  if (isLoading) return <Typography>Загрузка…</Typography>;

  const items = data?.items ?? [];

  return (
    <Stack spacing={2}>
      <Typography variant="h5">Аудит</Typography>
      {items.map((a: any) => (
        <Card key={a.id} variant="outlined">
          <CardContent>
            <Typography variant="subtitle1">{a.action}</Typography>
            <Typography variant="body2" color="text.secondary">
              {new Date(a.createdAt).toLocaleString("ru-RU")} • {a.actor?.email ?? "system"} • {a.ip ?? ""}</Typography>
            {a.entity && <Typography variant="body2">Entity: {a.entity} {a.entityId ?? ""}</Typography>}
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}
