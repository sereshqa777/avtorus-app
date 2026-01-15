import { PropsWithChildren } from "react";
import { AppBar, Box, Button, Container, Toolbar, Typography } from "@mui/material";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useStaffMeQuery, useStaffLogoutMutation } from "../../store/api";

export function AdminLayout({ children }: PropsWithChildren) {
  const loc = useLocation();
  const { data, isLoading, isError } = useStaffMeQuery();
  const [logout] = useStaffLogoutMutation();

  if (isLoading) return <Box sx={{ p: 3 }}>Загрузка…</Box>;
  if (isError) return <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />;

  const user = data?.user;

  return (
    <>
      <AppBar position="static" color="default" elevation={0}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Авторусь — Admin
          </Typography>
          <Button component={Link} to="/admin/models">Модели</Button>
          <Button component={Link} to="/admin/config">Комплектации/Опции</Button>
          {user?.role === "ADMIN" && <Button component={Link} to="/admin/audit">Аудит</Button>}
          <Box sx={{ flexGrow: 0.2 }} />
          <Typography variant="body2" color="text.secondary" sx={{ mr: 2 }}>
            {user?.email} ({user?.role})
          </Typography>
          <Button
            onClick={async () => {
              await logout().unwrap();
              window.location.href = "/admin/login";
            }}
          >
            Выйти
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 3 }}>
        {children}
      </Container>
    </>
  );
}
