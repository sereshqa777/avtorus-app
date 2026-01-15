import { useMemo, useState } from "react";
import {
  Box, Button, Card, CardContent, Divider, MenuItem, Stack, TextField, Typography
} from "@mui/material";
import {
  useAdminModelsQuery,
  useAdminTrimsByModelQuery,
  useAdminCreateTrimMutation,
  useAdminUpdateTrimMutation,
  useAdminDeleteTrimMutation,
  useAdminOptionsByTrimQuery,
  useAdminCreateOptionMutation,
  useAdminUpdateOptionMutation,
  useAdminDeleteOptionMutation,
  useAdminIncompatibilitiesQuery,
  useAdminCreateIncompatibilityMutation,
  useAdminDeleteIncompatibilityMutation
} from "../../store/api";

export function AdminConfigPage() {
  const { data: modelsData } = useAdminModelsQuery();
  const models = modelsData?.items ?? [];

  const [modelId, setModelId] = useState<string>("");
  const { data: trimsData } = useAdminTrimsByModelQuery(modelId, { skip: !modelId } as any);
  const trims = trimsData?.items ?? [];

  const [trimId, setTrimId] = useState<string>("");

  const { data: optionsData } = useAdminOptionsByTrimQuery(trimId, { skip: !trimId } as any);
  const options = optionsData?.items ?? [];

  const { data: incompData } = useAdminIncompatibilitiesQuery(trimId, { skip: !trimId } as any);
  const incomps = incompData?.items ?? [];

  const [createTrim] = useAdminCreateTrimMutation();
  const [updateTrim] = useAdminUpdateTrimMutation();
  const [deleteTrim] = useAdminDeleteTrimMutation();

  const [createOption] = useAdminCreateOptionMutation();
  const [updateOption] = useAdminUpdateOptionMutation();
  const [deleteOption] = useAdminDeleteOptionMutation();

  const [createInc] = useAdminCreateIncompatibilityMutation();
  const [deleteInc] = useAdminDeleteIncompatibilityMutation();

  const newTrim = useMemo(() => ({ name: "", priceDelta: 0 }), []);
  const [trimForm, setTrimForm] = useState<any>(newTrim);

  const newOption = useMemo(() => ({ code: "", name: "", price: 0, category: "Package", isDefault: false }), []);
  const [optForm, setOptForm] = useState<any>(newOption);

  const [incA, setIncA] = useState<string>("");
  const [incB, setIncB] = useState<string>("");

  return (
    <Stack spacing={2}>
      <Typography variant="h5">Комплектации / Опции / Несовместимости</Typography>

      <Card variant="outlined">
        <CardContent sx={{ display: "grid", gap: 2 }}>
          <TextField
            select
            label="Модель"
            value={modelId}
            onChange={(e) => {
              setModelId(e.target.value);
              setTrimId("");
            }}
          >
            <MenuItem value="">—</MenuItem>
            {models.map((m: any) => (
              <MenuItem key={m.id} value={m.id}>{m.brand} {m.name}</MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Комплектация"
            value={trimId}
            disabled={!modelId}
            onChange={(e) => setTrimId(e.target.value)}
          >
            <MenuItem value="">—</MenuItem>
            {trims.map((t: any) => (
              <MenuItem key={t.id} value={t.id}>{t.name} ({t.priceDelta >= 0 ? "+" : ""}{t.priceDelta.toLocaleString("ru-RU")} ₽)</MenuItem>
            ))}
          </TextField>
        </CardContent>
      </Card>

      {modelId && (
        <Card variant="outlined">
          <CardContent sx={{ display: "grid", gap: 2 }}>
            <Typography variant="h6">Добавить комплектацию</Typography>
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
              <TextField label="Название" value={trimForm.name} onChange={(e) => setTrimForm({ ...trimForm, name: e.target.value })} />
              <TextField label="priceDelta" type="number" value={trimForm.priceDelta} onChange={(e) => setTrimForm({ ...trimForm, priceDelta: Number(e.target.value) })} />
              <Button variant="contained" onClick={async () => {
                await createTrim({ modelId, body: trimForm }).unwrap();
                setTrimForm(newTrim);
              }}>Добавить</Button>
            </Box>

            <Divider />

            <Typography variant="subtitle1">Существующие комплектации</Typography>
            <Stack spacing={1}>
              {trims.map((t: any) => (
                <Box key={t.id} sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
                  <Typography sx={{ minWidth: 220 }}>{t.name}</Typography>
                  <Typography color="text.secondary" sx={{ minWidth: 120 }}>{t.priceDelta.toLocaleString("ru-RU")} ₽</Typography>
                  <Button size="small" onClick={async () => {
                    const name = prompt("Название", t.name);
                    if (name == null) return;
                    const pd = Number(prompt("priceDelta", String(t.priceDelta)) ?? t.priceDelta);
                    await updateTrim({ id: t.id, body: { name, priceDelta: pd } }).unwrap();
                  }}>Изменить</Button>
                  <Button size="small" color="error" onClick={async () => {
                    if (!confirm("Удалить комплектацию?")) return;
                    await deleteTrim(t.id).unwrap();
                    if (trimId === t.id) setTrimId("");
                  }}>Удалить</Button>
                </Box>
              ))}
            </Stack>
          </CardContent>
        </Card>
      )}

      {trimId && (
        <Stack spacing={2}>
          <Card variant="outlined">
            <CardContent sx={{ display: "grid", gap: 2 }}>
              <Typography variant="h6">Опции</Typography>

              <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                <TextField label="code" value={optForm.code} onChange={(e) => setOptForm({ ...optForm, code: e.target.value })} />
                <TextField label="Название" value={optForm.name} onChange={(e) => setOptForm({ ...optForm, name: e.target.value })} />
                <TextField label="Категория" value={optForm.category} onChange={(e) => setOptForm({ ...optForm, category: e.target.value })} />
                <TextField label="Цена" type="number" value={optForm.price} onChange={(e) => setOptForm({ ...optForm, price: Number(e.target.value) })} />
                <Button variant="contained" onClick={async () => {
                  await createOption({ trimId, body: optForm }).unwrap();
                  setOptForm(newOption);
                }}>Добавить</Button>
              </Box>

              <Divider />

              <Stack spacing={1}>
                {options.map((o: any) => (
                  <Box key={o.id} sx={{ display: "flex", gap: 1, alignItems: "center", flexWrap: "wrap" }}>
                    <Typography sx={{ minWidth: 200 }}>{o.code}</Typography>
                    <Typography sx={{ minWidth: 260 }}>{o.name}</Typography>
                    <Typography color="text.secondary" sx={{ minWidth: 140 }}>{o.category} • {o.price.toLocaleString("ru-RU")} ₽</Typography>
                    <Button size="small" onClick={async () => {
                      const name = prompt("Название", o.name);
                      if (name == null) return;
                      const price = Number(prompt("Цена", String(o.price)) ?? o.price);
                      const category = prompt("Категория", o.category) ?? o.category;
                      const code = prompt("code", o.code) ?? o.code;
                      await updateOption({ id: o.id, body: { code, name, price, category, isDefault: o.isDefault } }).unwrap();
                    }}>Изменить</Button>
                    <Button size="small" color="error" onClick={async () => {
                      if (!confirm("Удалить опцию?")) return;
                      await deleteOption(o.id).unwrap();
                    }}>Удалить</Button>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>

          <Card variant="outlined">
            <CardContent sx={{ display: "grid", gap: 2 }}>
              <Typography variant="h6">Несовместимости</Typography>

              <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                <TextField select label="Option A" value={incA} onChange={(e) => setIncA(e.target.value)} sx={{ minWidth: 240 }}>
                  <MenuItem value="">—</MenuItem>
                  {options.map((o: any) => <MenuItem key={o.id} value={o.id}>{o.code}</MenuItem>)}
                </TextField>
                <TextField select label="Option B" value={incB} onChange={(e) => setIncB(e.target.value)} sx={{ minWidth: 240 }}>
                  <MenuItem value="">—</MenuItem>
                  {options.map((o: any) => <MenuItem key={o.id} value={o.id}>{o.code}</MenuItem>)}
                </TextField>
                <Button variant="contained" disabled={!incA || !incB} onClick={async () => {
                  await createInc({ trimId, body: { optionAId: incA, optionBId: incB } }).unwrap();
                  setIncA(""); setIncB("");
                }}>Добавить</Button>
              </Box>

              <Divider />

              <Stack spacing={1}>
                {incomps.map((it: any) => (
                  <Box key={it.id} sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
                    <Typography>
                      {it.optionA?.code} ⟂ {it.optionB?.code} {it.reason ? `— ${it.reason}` : ""}
                    </Typography>
                    <Button color="error" size="small" onClick={async () => {
                      if (!confirm("Удалить несовместимость?")) return;
                      await deleteInc(it.id).unwrap();
                    }}>Удалить</Button>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      )}
    </Stack>
  );
}
