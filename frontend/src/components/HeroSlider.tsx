import * as React from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'

import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, EffectFade, Pagination, Navigation } from 'swiper/modules'

import 'swiper/css'
import 'swiper/css/effect-fade'
import 'swiper/css/pagination'
import 'swiper/css/navigation'
import { Container } from '@mui/material'

type SlideItem = {
    id: string
    imageUrl: string
    subtitle?: string
    title?: string
    ctaLabel?: string
    onCtaClick?: () => void
}

export function HeroSlider({ slides }: { slides: SlideItem[] }) {
    return (
        <Box sx={{ width: '100%', overflowX: 'hidden' }}>
            <Swiper
                modules={[Autoplay, EffectFade, Pagination, Navigation]}
                effect="fade"
                fadeEffect={{ crossFade: true }}
                loop
                speed={900}
                autoplay={{ delay: 4200, disableOnInteraction: false }}
                pagination={{ clickable: true }}
                navigation
                style={{ width: '100%' }}
            >
                {slides.map((s, idx) => (
                    <SwiperSlide key={s.id}>
                        <Box
                            sx={{
                                position: 'relative',
                                width: '100%',
                                height: { xs: '88vh', md: '100vh' },
                                minHeight: { xs: 520, md: 720 },
                            }}
                        >
                            <Box
                                component="img"
                                src={s.imageUrl}
                                alt={s.title ?? `slide-${idx + 1}`}
                                loading={idx === 0 ? 'eager' : 'lazy'}
                                sx={{
                                    position: 'absolute',
                                    inset: 0,
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                }}
                            />

                            <Box
                                sx={{
                                    position: 'absolute',
                                    inset: 0,
                                    background:
                                        'linear-gradient(90deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.30) 45%, rgba(0,0,0,0.10) 100%)',
                                }}
                            />

                            <Box
                                sx={{
                                    position: 'relative',
                                    height: '90%',
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    px: { xs: 2, md: 8 },
                                    maxWidth: 1440,
                                    mx: 'auto',
                                }}
                            >
                                <Box sx={{ maxWidth: 760 }}>
                                    {s.subtitle && (
                                        <Typography
                                            sx={{
                                                color: 'rgba(255,255,255,0.78)',
                                                letterSpacing: 1.4,
                                                textTransform: 'uppercase',
                                                fontSize: { xs: 12, md: 13 },
                                                mb: 1.5,
                                            }}
                                        >
                                            {s.subtitle}
                                        </Typography>
                                    )}

                                    {s.title && (
                                        <Typography
                                            component="h1"
                                            sx={{
                                                color: '#fff',
                                                fontWeight: 900,
                                                lineHeight: 1.05,
                                                fontSize: {
                                                    xs: 40,
                                                    sm: 52,
                                                    md: 72,
                                                },
                                                mb: 2,
                                            }}
                                        >
                                            {s.title}
                                        </Typography>
                                    )}

                                    {s.ctaLabel && (
                                        <Button
                                            variant="contained"
                                            onClick={s.onCtaClick}
                                            sx={{
                                                mt: 2,
                                                borderRadius: 999,
                                                px: 3,
                                                py: 1.4,
                                                fontWeight: 800,
                                                textTransform: 'none',
                                                background:
                                                    'rgba(217,0,0,0.95)',
                                                '&:hover': {
                                                    background:
                                                        'rgba(191,0,0,1)',
                                                },
                                            }}
                                        >
                                            {s.ctaLabel}
                                        </Button>
                                    )}
                                </Box>
                            </Box>
                        </Box>
                    </SwiperSlide>
                ))}
            </Swiper>

            <style>{`
        .swiper { width: 100%; }
        .swiper-pagination-bullets { bottom: 22px !important; }
        .swiper-pagination-bullet { background: white; opacity: .45; }
        .swiper-pagination-bullet-active { opacity: 1; }
        .swiper-button-prev, .swiper-button-next { color: rgba(255,255,255,.9); }
        @media (max-width: 900px) {
          .swiper-button-prev, .swiper-button-next { display: none; }
        }
      `}</style>
        </Box>
    )
}
