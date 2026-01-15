import * as React from 'react'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'

type Offer = {
    id: string
    image: string
    title: string
    desc: string
    onClick?: () => void
}

export function SpecialOffersSection({
    title = 'Специальные предложения',
    subtitle = 'Предлагаем выгодные условия на новые и\nподержанные автомобили. Экономьте с нами!',
    offers,
}: {
    title?: string
    subtitle?: string
    offers: Offer[]
}) {
    return (
        <Box
            component="section"
            sx={{ py: { xs: 7, md: 10 }, background: '#fff' }}
        >
            <Container maxWidth="lg">
                <Box sx={{ textAlign: 'center', mb: { xs: 5, md: 7 } }}>
                    <Typography
                        component="h2"
                        sx={{
                            fontSize: { xs: 26, md: 32 },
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
                            fontSize: 13,
                            lineHeight: 1.7,
                            color: 'rgba(0,0,0,0.70)',
                            maxWidth: 520,
                            mx: 'auto',
                        }}
                    >
                        {subtitle}
                    </Typography>
                </Box>

                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                        columnGap: { xs: 3, md: 6 },
                        rowGap: { xs: 5, md: 7 },
                        // как на скрине: блок не слишком широкий
                        maxWidth: 860,
                        mx: 'auto',
                    }}
                >
                    {offers.slice(0, 4).map((o) => (
                        <Box
                            key={o.id}
                            role={o.onClick ? 'button' : undefined}
                            tabIndex={o.onClick ? 0 : -1}
                            onClick={o.onClick}
                            onKeyDown={(e) => {
                                if (!o.onClick) return
                                if (e.key === 'Enter' || e.key === ' ')
                                    o.onClick()
                            }}
                            sx={{
                                cursor: o.onClick ? 'pointer' : 'default',
                                outline: 'none',
                            }}
                        >
                            <Box
                                component="img"
                                src={o.image}
                                alt={o.title}
                                loading="lazy"
                                sx={{
                                    width: '100%',
                                    height: { xs: 220, md: 260 },
                                    objectFit: 'cover',
                                    display: 'block',
                                    background: '#f2f2f2',
                                }}
                            />

                            <Box sx={{ mt: 2 }}>
                                <Typography
                                    component="h3"
                                    sx={{
                                        fontSize: 18,
                                        fontWeight: 900,
                                        color: '#111',
                                        lineHeight: 1.25,
                                        mb: 0.75,
                                    }}
                                >
                                    {o.title}
                                </Typography>

                                <Typography
                                    sx={{
                                        fontSize: 12,
                                        color: 'rgba(0,0,0,0.65)',
                                        lineHeight: 1.6,
                                        maxWidth: 360,
                                    }}
                                >
                                    {o.desc}
                                </Typography>
                            </Box>
                        </Box>
                    ))}
                </Box>
            </Container>
        </Box>
    )
}
