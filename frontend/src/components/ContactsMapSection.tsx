import * as React from 'react'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import Link from '@mui/material/Link'

import PhoneIphoneIcon from '@mui/icons-material/PhoneIphone'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined'
import { YandexMapDarkV2 } from './YandexMapDark'

type Props = {
    title?: string
    subtitle?: string
    phone?: string
    email?: string
    address?: string

    mapIframeSrc: string
    mapHeight?: number
}

function ContactMini({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode
    label: string
    value: React.ReactNode
}) {
    return (
        <Stack spacing={0.6} alignItems="center" sx={{ minWidth: 220 }}>
            <Box sx={{ color: 'rgba(0,0,0,0.55)' }}>{icon}</Box>
            <Typography
                sx={{
                    fontSize: 12,
                    fontWeight: 800,
                    color: 'rgba(0,0,0,0.75)',
                }}
            >
                {label}
            </Typography>
            <Typography sx={{ fontSize: 12, color: 'rgba(0,0,0,0.55)' }}>
                {value}
            </Typography>
        </Stack>
    )
}

export function ContactsMapSection({
    title = 'Контактная информация',
    subtitle = 'Свяжитесь с нами удобным для вас способом\nдля консультации и записи на встречу',
    phone = '+7 (495) 123-45-67',
    email = 'info@autoruss.ru',
    address = 'г. Москва, ул. Примерная, 1',
    mapIframeSrc,
    mapHeight = 620,
}: Props) {
    return (
        <Box component="section" sx={{ background: '#fff', pb: 0, mb: 0 }}>
            <Box sx={{ py: { xs: 6, md: 8 }, mb: { xs: 4, md: 6 } }}>
                <Container maxWidth="lg">
                    <Box sx={{ textAlign: 'center' }}>
                        <Typography
                            component="h2"
                            sx={{
                                fontSize: { xs: 22, md: 26 },
                                fontWeight: 800,
                                color: '#111',
                                mb: 1.25,
                            }}
                        >
                            {title}
                        </Typography>

                        <Typography
                            sx={{
                                whiteSpace: 'pre-line',
                                fontSize: 12,
                                lineHeight: 1.7,
                                color: 'rgba(0,0,0,0.55)',
                                maxWidth: 420,
                                mx: 'auto',
                                mb: { xs: 4, md: 5 },
                            }}
                        >
                            {subtitle}
                        </Typography>

                        <Stack
                            direction={{ xs: 'column', md: 'row' }}
                            spacing={{ xs: 2.5, md: 6 }}
                            justifyContent="center"
                            alignItems="center"
                        >
                            <ContactMini
                                icon={<PhoneIphoneIcon fontSize="small" />}
                                label="Позвоните нам"
                                value={
                                    <Link
                                        underline="hover"
                                        href={`tel:${phone.replace(
                                            /[^\d+]/g,
                                            ''
                                        )}`}
                                    >
                                        {phone}
                                    </Link>
                                }
                            />
                            <ContactMini
                                icon={<EmailOutlinedIcon fontSize="small" />}
                                label="Электронная почта для связи"
                                value={
                                    <Link
                                        underline="hover"
                                        href={`mailto:${email}`}
                                    >
                                        {email}
                                    </Link>
                                }
                            />
                            <ContactMini
                                icon={<PlaceOutlinedIcon fontSize="small" />}
                                label="Адрес компании"
                                value={address}
                            />
                        </Stack>
                    </Box>
                </Container>
            </Box>
            <Box sx={{ width: '100%', height: 620 }}>
                <YandexMapDarkV2
                    center={[55.755814, 37.617635]} // Москва
                    zoom={10}
                />
            </Box>
        </Box>
    )
}
