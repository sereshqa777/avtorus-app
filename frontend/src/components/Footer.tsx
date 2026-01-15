import { Box, Container, Typography } from '@mui/material'

export function Footer() {
    return (
        <Box
            sx={{ mt: 6, py: 3, borderTop: '1px solid rgba(255,255,255,.08)' }}
        >
            <Container maxWidth="lg">
                <Typography variant="body2" sx={{ opacity: 0.7 }}>
                    © {new Date().getFullYear()} ООО «Авторусь». Демо‑проект по
                    диплому.
                </Typography>
            </Container>
        </Box>
    )
}
