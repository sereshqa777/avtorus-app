import * as React from 'react'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'

type Props = {
    title?: string
    text?: string
    imgMain: string
    imgTop: string
    imgBottom: string
}

function RedWaves() {
    return (
        <Box
            aria-hidden
            sx={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: { xs: 130, md: 170 },
                pointerEvents: 'none',
                zIndex: 0,
            }}
        >
            <svg
                viewBox="0 0 1440 220"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M0,220 L0,160 C240,190 430,205 720,220 C580,220 340,220 0,220 Z"
                    fill="#d60000"
                />
                <path
                    d="M1440,220 L1440,160 C1200,190 1010,205 720,220 C860,220 1100,220 1440,220 Z"
                    fill="#d60000"
                />
            </svg>
        </Box>
    )
}

export function AboutCompanyBlock({
    title = 'О нашей компании',
    text = 'Здесь вы можете узнать об истории нашей компании, наших ценностях и о том, как мы стремимся предлагать качественные автомобили и отличное обслуживание. Мы гордимся тем, что стали надёжным именем в автомобильной индустрии.',
    imgMain,
    imgTop,
    imgBottom,
}: Props) {
    return (
        <Box
            component="section"
            sx={{
                position: 'relative',
                background: '#e7e7e7',
                overflow: 'hidden',
                py: { xs: 6, md: 10 },
            }}
        >
            <RedWaves />

            <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', md: '1.1fr 0.9fr' },
                        alignItems: 'center',
                        gap: { xs: 5, md: 8 },
                        minHeight: { xs: 'auto', md: 520 },
                    }}
                >
                    <Box sx={{ maxWidth: 560 }}>
                        <Typography
                            component="h2"
                            sx={{
                                fontSize: { xs: 34, md: 44 },
                                fontWeight: 900,
                                color: '#111',
                                mb: 2,
                            }}
                        >
                            {title}
                        </Typography>

                        <Typography
                            sx={{
                                color: 'rgba(0,0,0,0.75)',
                                fontSize: { xs: 14, md: 16 },
                                lineHeight: 1.9,
                                maxWidth: 520,
                            }}
                        >
                            {text}
                        </Typography>
                    </Box>
                    <Box
                        sx={{
                            position: 'relative',
                            height: { xs: 420, md: 430 },
                            width: '100%',
                            justifySelf: { xs: 'stretch', md: 'end' },
                        }}
                    >
                        <Box
                            component="img"
                            src={imgMain}
                            alt="Фото компании 1"
                            loading="lazy"
                            sx={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: { xs: '70%', md: 320 },
                                height: { xs: 300, md: 360 },
                                objectFit: 'cover',
                                borderRadius: 0,
                                boxShadow: '0 12px 28px rgba(0,0,0,0.25)',
                                border: '6px solid rgba(255,255,255,0.25)',
                                background: '#fff',
                            }}
                        />
                        <Box
                            component="img"
                            src={imgTop}
                            alt="Фото компании 2"
                            loading="lazy"
                            sx={{
                                position: 'absolute',
                                top: { xs: 70, md: 95 },
                                right: 0,
                                width: { xs: '44%', md: 220 },
                                height: { xs: 190, md: 210 },
                                objectFit: 'cover',
                                boxShadow: '0 12px 28px rgba(0,0,0,0.25)',
                                border: '6px solid rgba(255,255,255,0.25)',
                                background: '#fff',
                            }}
                        />
                        <Box
                            component="img"
                            src={imgBottom}
                            alt="Фото компании 3"
                            loading="lazy"
                            sx={{
                                position: 'absolute',
                                bottom: 0,
                                left: { xs: '18%', md: 70 },
                                width: { xs: '78%', md: 360 },
                                height: { xs: 180, md: 200 },
                                objectFit: 'cover',
                                boxShadow: '0 12px 28px rgba(0,0,0,0.25)',
                                border: '6px solid rgba(255,255,255,0.25)',
                                background: '#fff',
                            }}
                        />
                    </Box>
                </Box>
            </Container>
        </Box>
    )
}
