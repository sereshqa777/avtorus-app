import {
    Box,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Divider,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Slider,
    Typography,
    Button,
} from '@mui/material'
import { useMemo, useState } from 'react'
import { useGetModelsQuery } from '../store/api'
import { CarCard } from '../components/CarCard'
import { CompareBar } from '../components/CompareBar'

const bodyTypes = [
    'SEDAN',
    'HATCHBACK',
    'WAGON',
    'SUV',
    'CROSSOVER',
    'COUPE',
    'MINIVAN',
    'PICKUP',
]

const accentRed = 'rgba(217,0,0,0.95)'

export function CatalogPage() {
    const [brand, setBrand] = useState<string>('')
    const [bodyType, setBodyType] = useState<string>('')
    const [budget, setBudget] = useState<number[]>([4_000_000, 12_000_000])

    const params = useMemo(
        () => ({
            brand: brand || undefined,
            bodyType: bodyType || undefined,
            priceMin: budget[0],
            priceMax: budget[1],
            page: 1,
            pageSize: 12,
        }),
        [brand, bodyType, budget]
    )

    const { data, isLoading, isError, refetch } = useGetModelsQuery(params)

    const onReset = () => {
        setBrand('')
        setBodyType('')
        setBudget([4_000_000, 12_000_000])
    }

    return (
        <Box
            sx={{
                // общая “страничная” композиция ближе к твоему лендингу
                display: 'grid',
                gap: { xs: 2.5, md: 3 },
                pb: { xs: 6, md: 8 },
            }}
        >
            {/* Header (как у секций) */}
            <Box
                sx={{
                    textAlign: { xs: 'left', md: 'center' },
                    mt: { xs: 1, md: 2 },
                }}
            >
                <Typography
                    sx={{
                        fontSize: 12,
                        letterSpacing: 1.6,
                        textTransform: 'uppercase',
                        color: 'rgba(0,0,0,0.55)',
                        mb: 1,
                    }}
                >
                    Каталог
                </Typography>

                <Typography
                    component="h1"
                    sx={{
                        fontSize: { xs: 28, md: 40 },
                        fontWeight: 900,
                        lineHeight: 1.1,
                        color: '#111',
                        mb: 1.25,
                    }}
                >
                    Каталог автомобилей
                </Typography>

                <Typography
                    sx={{
                        fontSize: 13,
                        lineHeight: 1.8,
                        color: 'rgba(0,0,0,0.60)',
                        maxWidth: 680,
                        mx: { xs: 0, md: 'auto' },
                    }}
                >
                    Подберите автомобиль по бренду, кузову и бюджету — быстро и
                    без лишних шагов.
                </Typography>
            </Box>

            {/* Filters panel (липкая панель как “витрина”) */}
            <Card
                elevation={0}
                sx={{
                    position: 'sticky',
                    top: { xs: 68, md: 82 }, // под твой sticky header (подстрой при необходимости)
                    zIndex: 5,
                    borderRadius: 3,
                    background: 'rgba(255,255,255,0.92)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(0,0,0,0.08)',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.06)',
                }}
            >
                <CardContent sx={{ display: 'grid', gap: 2 }}>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                                xs: '1fr',
                                md: '1fr 1fr 2fr auto',
                            },
                            gap: 2,
                            alignItems: 'end',
                        }}
                    >
                        <FormControl
                            fullWidth
                            size="small"
                            sx={{
                                borderRadius: 3,
                                border: '1px solid rgba(0, 0, 0, 0.46)',
                            }}
                        >
                            <InputLabel sx={{ color: 'rgba(0,0,0,0.75)' }}>
                                Бренд
                            </InputLabel>
                            <Select
                                value={brand}
                                label="Бренд"
                                onChange={(e) =>
                                    setBrand(String(e.target.value))
                                }
                            >
                                <MenuItem value="">Все</MenuItem>
                                <MenuItem value="BMW">BMW</MenuItem>
                                <MenuItem value="Audi">Audi</MenuItem>
                            </Select>
                        </FormControl>

                        <FormControl
                            fullWidth
                            size="small"
                            sx={{
                                borderRadius: 3,
                                border: '1px solid rgba(0, 0, 0, 0.46)',
                            }}
                        >
                            <InputLabel sx={{ color: 'rgba(0,0,0,0.75)' }}>
                                Кузов
                            </InputLabel>
                            <Select
                                value={bodyType}
                                label="Кузов"
                                onChange={(e) =>
                                    setBodyType(String(e.target.value))
                                }
                            >
                                <MenuItem value="">Все</MenuItem>
                                {bodyTypes.map((t) => (
                                    <MenuItem key={t} value={t}>
                                        {t}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <Box>
                            <Typography
                                sx={{
                                    mb: 1,
                                    fontSize: 12,
                                    letterSpacing: 0.3,
                                    color: 'rgba(0,0,0,0.65)',
                                }}
                            >
                                Бюджет (₽)
                            </Typography>

                            <Slider
                                value={budget}
                                onChange={(_, v) => setBudget(v as number[])}
                                min={1_000_000}
                                max={20_000_000}
                                step={100_000}
                                valueLabelDisplay="auto"
                                sx={{
                                    // аккуратный красный акцент
                                    color: accentRed,
                                    px: 1,
                                }}
                            />

                            <Box
                                sx={{
                                    display: 'flex',
                                    gap: 1,
                                    flexWrap: 'wrap',
                                }}
                            >
                                <Chip
                                    size="small"
                                    label={`от ${budget[0].toLocaleString(
                                        'ru-RU'
                                    )}`}
                                    sx={{
                                        borderRadius: 999,
                                        bgcolor: 'rgba(217,0,0,0.08)',
                                        color: 'rgba(0,0,0,0.75)',
                                        border: '1px solid rgba(217,0,0,0.18)',
                                    }}
                                />
                                <Chip
                                    size="small"
                                    label={`до ${budget[1].toLocaleString(
                                        'ru-RU'
                                    )}`}
                                    sx={{
                                        borderRadius: 999,
                                        bgcolor: 'rgba(0,0,0,0.04)',
                                        color: 'rgba(0,0,0,0.70)',
                                        border: '1px solid rgba(0,0,0,0.08)',
                                    }}
                                />
                            </Box>
                        </Box>

                        <Button
                            variant="outlined"
                            onClick={onReset}
                            sx={{
                                height: 40,
                                borderRadius: 999,
                                px: 2.5,
                                fontWeight: 800,
                                textTransform: 'none',
                                color: 'rgba(0,0,0,0.75)',
                                borderColor: 'rgba(0,0,0,0.18)',
                                '&:hover': {
                                    borderColor: 'rgba(0,0,0,0.28)',
                                    background: 'rgba(0,0,0,0.03)',
                                },
                            }}
                        >
                            Сбросить
                        </Button>
                    </Box>

                    <Divider sx={{ borderColor: 'rgba(0,0,0,0.10)' }} />

                    {/* Status blocks */}
                    {isLoading && (
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                py: 3,
                            }}
                        >
                            <CircularProgress sx={{ color: accentRed }} />
                        </Box>
                    )}

                    {isError && (
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: 2,
                            }}
                        >
                            <Typography sx={{ color: 'rgba(0,0,0,0.75)' }}>
                                Не удалось загрузить каталог.
                            </Typography>
                            <Button
                                onClick={() => refetch()}
                                variant="contained"
                                sx={{
                                    borderRadius: 999,
                                    px: 3,
                                    fontWeight: 900,
                                    textTransform: 'none',
                                    background: accentRed,
                                    boxShadow: 'none',
                                    '&:hover': {
                                        background: 'rgba(191,0,0,1)',
                                    },
                                }}
                            >
                                Повторить
                            </Button>
                        </Box>
                    )}
                </CardContent>
            </Card>

            {/* Results */}
            {data && (
                <Box sx={{ display: 'grid', gap: 2 }}>
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'baseline',
                            justifyContent: 'space-between',
                            gap: 2,
                            flexWrap: 'wrap',
                        }}
                    >
                        <Typography
                            sx={{ fontSize: 13, color: 'rgba(0,0,0,0.60)' }}
                        >
                            Найдено:{' '}
                            <b style={{ color: 'rgba(0,0,0,0.85)' }}>
                                {data.total}
                            </b>
                        </Typography>

                        <Typography
                            sx={{ fontSize: 12, color: 'rgba(0,0,0,0.45)' }}
                        >
                            Показано: {Math.min(data.items.length, 12)}
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                                xs: '1fr',
                                sm: '1fr 1fr',
                                md: '1fr 1fr 1fr',
                            },
                            gap: { xs: 2, md: 2.5 },
                        }}
                    >
                        {data.items.map((m) => (
                            <CarCard key={m.id} model={m} />
                        ))}
                    </Box>
                </Box>
            )}

            {/* Compare bar */}
            <CompareBar />
        </Box>
    )
}
