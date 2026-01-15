import { useMemo, useState } from "react";
import {
  Box, Button, Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, Stack, TextField, Typography
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { useAdminModelsQuery, useAdminCreateModelMutation, useAdminUpdateModelMutation, useAdminDeleteModelMutation } from "../../store/api";

const bodyTypes = ["SEDAN","HATCHBACK","WAGON","SUV","CROSSOVER","COUPE","CONVERTIBLE","VAN","PICKUP"];

export function AdminModelsPage() {
  const { data, isLoading } = useAdminModelsQuery();
  const [createModel] = useAdminCreateModelMutation();
  const [updateModel] = useAdminUpdateModelMutation();
  const [deleteModel] = useAdminDeleteModelMutation();

  const items = data?.items ?? [];

  const empty = useMemo(() => ({
    brand: "",
    name: "",
    bodyType: "SUV",
    basePrice: 0,
    powerHp: 0,
    drive: "AWD",
    fuel: "Бензин",
    imageUrl: ""
  }), []);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<any>(empty);

  const openCreate = () => {
    setEditingId(null);
    setForm(empty);
    setOpen(true);
  };
  const openEdit = (m: any) => {
    setEditingId(m.id);
    setForm({ ...m, imageUrl: m.imageUrl ?? "" });
    setOpen(true);
  };

  return (
    <Stack spacing={2}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h5">Модели</Typography>
        <Button variant="contained" onClick={openCreate}>Добавить модель</Button>
      </Box>

      {isLoading ? (
        <Typography>Загрузка…</Typography>
      ) : (
        <Stack spacing={2}>
          {items.map((m: any) => (
            <Card key={m.id} variant="outlined">
              <CardContent sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
                <Box>
                  <Typography variant="h6">{m.brand} {m.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {m.bodyType} • {m.drive} • {m.fuel} • {m.powerHp} л.с. • {m.basePrice.toLocaleString("ru-RU")} ₽
                  </Typography>
                  {m.imageUrl && <Typography variant="caption" color="text.secondary">{m.imageUrl}</Typography>}
                </Box>
                <Box>
                  <IconButton onClick={() => openEdit(m)}><EditIcon /></IconButton>
                  <IconButton
                    onClick={async () => {
                      if (!confirm("Удалить модель?")) return;
                      await deleteModel(m.id).unwrap();
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editingId ? "Редактировать" : "Новая модель"}</DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2, pt: 2 }}>
          <TextField label="Бренд" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          <TextField label="Название" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <TextField label="BodyType (enum)" helperText={"Напр.: " + bodyTypes.join(", ")} value={form.bodyType}
            onChange={(e) => setForm({ ...form, bodyType: e.target.value })} />
          <TextField label="Базовая цена (₽)" type="number" value={form.basePrice}
            onChange={(e) => setForm({ ...form, basePrice: Number(e.target.value) })} />
          <TextField label="Мощность (л.с.)" type="number" value={form.powerHp}
            onChange={(e) => setForm({ ...form, powerHp: Number(e.target.value) })} />
          <TextField label="Привод" value={form.drive} onChange={(e) => setForm({ ...form, drive: e.target.value })} />
          <TextField label="Топливо" value={form.fuel} onChange={(e) => setForm({ ...form, fuel: e.target.value })} />
          <TextField label="URL изображения" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Отмена</Button>
          <Button
            variant="contained"
            onClick={async () => {
              const payload = { ...form, imageUrl: form.imageUrl ? form.imageUrl : null };
              if (editingId) {
                await updateModel({ id: editingId, body: payload }).unwrap();
              } else {
                await createModel(payload).unwrap();
              }
              setOpen(false);
            }}
          >
            Сохранить
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
