import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
    palette: {
        mode: 'dark',
        background: { default: '#E7E7E7', paper: '#1a1a1a' },
        primary: { main: '#3b82f6' },
        secondary: { main: '#f59e0b' },
    },
    shape: { borderRadius: 14 },
    typography: {
        fontFamily: ['Inter', 'Roboto', 'system-ui', 'sans-serif'].join(','),
    },
})
