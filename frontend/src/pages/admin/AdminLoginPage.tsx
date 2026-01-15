import { useState } from "react";
import { Alert, Box, Button, Card, CardContent, TextField, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useStaffLoginMutation } from "../../store/api";

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [login, { isLoading }] = useStaffLoginMutation();
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("Admin123!");
  const [error, setError] = useState<string | null>(null);

  return (
    <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
      <Card sx={{ width: 440 }}>
        <CardContent>
          <Typography variant="h5" sx={{ mb: 1.5 }}>Админ‑панель</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Вход для сотрудников «Авторусь»
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Box component="form"
            onSubmit={async (e) => {
              e.preventDefault();
              setError(null);
              try {
                await login({ email, password }).unwrap();
                navigate("/admin/models");
              } catch (err: any) {
                setError(err?.data?.error ?? "Не удалось войти");
              }
            }}
            sx={{ display: "grid", gap: 2 }}
          >
            <TextField label="Email" value={email} onChange={(e) => setEmail(e.target.value)} fullWidth />
            <TextField label="Пароль" value={password} onChange={(e) => setPassword(e.target.value)} type="password" fullWidth />
            <Button type="submit" variant="contained" disabled={isLoading}>
              Войти
            </Button>
          </Box>

          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 2 }}>
            По умолчанию (seed): admin@example.com / Admin123!
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
