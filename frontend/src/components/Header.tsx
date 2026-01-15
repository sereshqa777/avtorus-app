import * as React from 'react'
import { NavLink, useLocation } from 'react-router-dom'

import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Drawer from '@mui/material/Drawer'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Divider from '@mui/material/Divider'
import Slide from '@mui/material/Slide'
import useScrollTrigger from '@mui/material/useScrollTrigger'
import Typography from '@mui/material/Typography'

import MenuIcon from '@mui/icons-material/Menu'
import CloseIcon from '@mui/icons-material/Close'

type NavItem = { label: string; to: string }

function AutorusLogoSvg(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            viewBox="0 0 220 44"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Авторусь"
            {...props}
        >
            <g fill="none" fillRule="evenodd">
                <circle
                    cx="22"
                    cy="22"
                    r="18"
                    stroke="currentColor"
                    strokeWidth="3"
                    opacity="0.9"
                />
                <path
                    d="M22 13 L31 31 H27.2 L25.4 27.4 H18.6 L16.8 31 H13 L22 13 Z M20 24.2 H24 L22 20.4 L20 24.2 Z"
                    fill="currentColor"
                    opacity="0.95"
                />
                <text
                    x="52"
                    y="29"
                    fontFamily="Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial"
                    fontSize="20"
                    fontWeight="800"
                    letterSpacing="1.2"
                    fill="currentColor"
                >
                    АВТОРУСЬ
                </text>
            </g>
        </svg>
    )
}

function HideOnScroll({ children }: { children: React.ReactElement }) {
    const trigger = useScrollTrigger({ threshold: 12 })
    return (
        <Slide appear={false} direction="down" in={!trigger}>
            {children}
        </Slide>
    )
}

export function Header() {
    const location = useLocation()
    const [drawerOpen, setDrawerOpen] = React.useState(false)
    const scrolled = useScrollTrigger({ threshold: 40 })

    const leftNav: NavItem[] = [
        { label: 'Каталог автомобилей', to: '/catalog' },
        { label: 'Специальные предложения', to: '/specials' },
    ]

    const rightNav: NavItem[] = [
        { label: 'Финансирование', to: '/financing' },
        { label: 'Контакты', to: '/contacts' },
    ]

    const mobileExtra: NavItem[] = [
        { label: 'Новые автомобили', to: '/catalog?condition=new' },
        { label: 'Подержанные автомобили', to: '/catalog?condition=used' },
        { label: 'О нашей компании', to: '/about' },
    ]

    const isActive = (to: string) => location.pathname === to

    const linkSx = {
        fontWeight: 400,
        letterSpacing: 0.2,
        textTransform: 'none',
        px: 1.2,
        borderRadius: 999,
        color: 'inherit',
        opacity: 0.92,
        '&:hover': { background: 'rgba(255,255,255,0.10)', opacity: 1 },
    } as const

    return (
        <>
            <HideOnScroll>
                <AppBar
                    position="sticky"
                    elevation={0}
                    sx={{
                        color: '#fff',
                        background: scrolled
                            ? 'rgba(12, 12, 14, 0.60)'
                            : 'rgb(255, 0, 0)',
                        backdropFilter: scrolled ? 'blur(14px)' : 'blur(8px)',
                        borderBottom: scrolled
                            ? '1px solid rgba(255,255,255,0.14)'
                            : '1px solid rgba(255,255,255,0.06)',
                        transition:
                            'background 180ms ease, border-color 180ms ease, backdrop-filter 180ms ease',
                    }}
                >
                    <Toolbar
                        sx={{
                            minHeight: { xs: 64, md: 100 },
                            px: { xs: 1, md: 2 },

                            display: 'grid',
                            gridTemplateColumns: {
                                xs: 'auto 1fr auto',
                                md: '1fr auto 1fr',
                            },
                            alignItems: 'center',
                        }}
                    >
                        <Box
                            sx={{
                                display: { xs: 'flex', md: 'none' },
                                alignItems: 'center',
                            }}
                        >
                            <IconButton
                                color="inherit"
                                aria-label="Открыть меню"
                                onClick={() => setDrawerOpen(true)}
                            >
                                <MenuIcon />
                            </IconButton>
                        </Box>

                        <Box
                            sx={{
                                display: { xs: 'none', md: 'flex' },
                                flexDirection: 'column',
                                alignItems: 'flex-start',

                                justifySelf: 'end', // 🔥 прижали к центру
                                pr: 30, // 🔥 расстояние до логотипа (регулируй 2–6)

                                lineHeight: 1.1,
                            }}
                        >
                            {leftNav.map((item) => (
                                <Button
                                    key={item.to}
                                    component={NavLink}
                                    to={item.to}
                                    sx={{
                                        py: 0.25,
                                        fontSize: 18,
                                        lineHeight: 1.1,
                                        justifyContent: 'flex-start',
                                        ...linkSx,
                                        background: isActive(item.to)
                                            ? 'rgba(255,255,255,0.12)'
                                            : 'transparent',
                                        // 🔥 отступ ТОЛЬКО для "Специальные предложения"
                                        pl: item.to === '/specials' ? 5 : 0,
                                    }}
                                >
                                    {item.label}
                                </Button>
                            ))}
                        </Box>

                        <Box
                            component={NavLink}
                            to="/"
                            sx={{
                                justifySelf: 'center',
                                display: 'flex',
                                alignItems: 'center',
                                color: 'inherit',
                                textDecoration: 'none',
                            }}
                        >
                            <AutorusLogoSvg width={200} height={44} />
                        </Box>

                        <Box
                            sx={{
                                display: { xs: 'none', md: 'flex' },
                                justifySelf: 'start', // 🔥 прижали к центру
                                pl: 20, // 🔥 расстояние до логотипа
                                gap: 7,
                                alignItems: 'center',
                            }}
                        >
                            {rightNav.map((item) => (
                                <Button
                                    key={item.to}
                                    component={NavLink}
                                    to={item.to}
                                    sx={{
                                        ...linkSx,
                                        fontSize: 18,
                                        background: isActive(item.to)
                                            ? 'rgba(255,255,255,0.12)'
                                            : 'transparent',
                                    }}
                                >
                                    {item.label}
                                </Button>
                            ))}
                        </Box>

                        <Box
                            sx={{
                                display: { xs: 'flex', md: 'none' },
                                ml: 'auto',
                            }}
                        />
                    </Toolbar>
                </AppBar>
            </HideOnScroll>

            <Drawer
                anchor="left"
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                PaperProps={{
                    sx: {
                        width: 'min(92vw, 360px)',
                        background: 'rgba(12, 12, 14, 0.96)',
                        color: '#fff',
                        backdropFilter: 'blur(18px)',
                    },
                }}
            >
                <Box
                    sx={{
                        p: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <AutorusLogoSvg width={180} height={40} />
                    <IconButton
                        color="inherit"
                        aria-label="Закрыть"
                        onClick={() => setDrawerOpen(false)}
                    >
                        <CloseIcon />
                    </IconButton>
                </Box>

                <Divider sx={{ borderColor: 'rgba(255,255,255,0.10)' }} />

                <Box sx={{ p: 1.5 }}>
                    <Typography
                        sx={{
                            opacity: 0.7,
                            fontSize: 12,
                            letterSpacing: 0.6,
                            mb: 1,
                        }}
                    >
                        МЕНЮ
                    </Typography>

                    <List sx={{ p: 0 }}>
                        {[...leftNav, ...rightNav].map((item) => (
                            <ListItemButton
                                key={item.to}
                                component={NavLink}
                                to={item.to}
                                onClick={() => setDrawerOpen(false)}
                                selected={isActive(item.to)}
                                sx={{
                                    borderRadius: 2,
                                    mb: 0.5,
                                    '&.Mui-selected': {
                                        background: 'rgba(255,255,255,0.10)',
                                    },
                                    '&.Mui-selected:hover': {
                                        background: 'rgba(255,255,255,0.14)',
                                    },
                                }}
                            >
                                <ListItemText primary={item.label} />
                            </ListItemButton>
                        ))}
                    </List>

                    <Divider
                        sx={{ borderColor: 'rgba(255,255,255,0.10)', my: 1.5 }}
                    />

                    <Typography
                        sx={{
                            opacity: 0.7,
                            fontSize: 12,
                            letterSpacing: 0.6,
                            mb: 1,
                        }}
                    >
                        РАЗДЕЛЫ
                    </Typography>

                    <List sx={{ p: 0 }}>
                        {mobileExtra.map((item) => (
                            <ListItemButton
                                key={item.to}
                                component={NavLink}
                                to={item.to}
                                onClick={() => setDrawerOpen(false)}
                                selected={isActive(item.to)}
                                sx={{
                                    borderRadius: 2,
                                    mb: 0.5,
                                    '&.Mui-selected': {
                                        background: 'rgba(255,255,255,0.10)',
                                    },
                                    '&.Mui-selected:hover': {
                                        background: 'rgba(255,255,255,0.14)',
                                    },
                                }}
                            >
                                <ListItemText primary={item.label} />
                            </ListItemButton>
                        ))}
                    </List>
                </Box>
            </Drawer>
        </>
    )
}
