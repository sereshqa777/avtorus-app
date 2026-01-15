import {
    Box,
    Button,
    Card,
    CardContent,
    CircularProgress,
    Divider,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Typography,
    Alert,
} from '@mui/material'
import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
    useCalculateMutation,
    useGetModelQuery,
    useGetOptionsQuery,
} from '../store/api'
import { TestDriveForm } from '../components/TestDriveForm'

export function ModelPage() {
    const { id } = useParams()
    const { data: model, isLoading, isError } = useGetModelQuery(id!)
    const [trimId, setTrimId] = useState<string>('')

    const activeTrimId = trimId || model?.trims?.[0]?.id || ''
    const { data: options, isLoading: optLoading } = useGetOptionsQuery(
        activeTrimId,
        { skip: !activeTrimId }
    )

    const [selected, setSelected] = useState<Record<string, string[]>>({})
    const optionIds = useMemo(() => Object.values(selected).flat(), [selected])

    const [calculate, calcState] = useCalculateMutation()

    const handleToggle = (category: string, optionId: string) => {
        setSelected((prev) => {
            const cur = prev[category] ?? []
            // single-select for Color & Wheels, multi for others
            const single =
                category.toLowerCase() === 'color' ||
                category.toLowerCase() === 'wheels'
            const next = single
                ? [optionId]
                : cur.includes(optionId)
                ? cur.filter((x) => x !== optionId)
                : [...cur, optionId]
            return { ...prev, [category]: next }
        })
    }

    const runCalc = async () => {
        if (!model || !activeTrimId) return
        await calculate({
            modelId: model.id,
            trimId: activeTrimId,
            optionIds,
        }).unwrap()
    }

    if (isLoading)
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress />
            </Box>
        )
    if (isError || !model)
        return <Alert severity="error">Модель не найдена.</Alert>

    return (
        <Box sx={{ display: 'grid', gap: 2 }}>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
                {model.brand} {model.name}
            </Typography>

            <Card>
                <CardContent sx={{ display: 'grid', gap: 2 }}>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                            gap: 2,
                        }}
                    >
                        <Box>
                            <Typography sx={{ opacity: 0.8 }}>
                                Базовая цена
                            </Typography>
                            <Typography variant="h5" sx={{ fontWeight: 800 }}>
                                {model.basePrice.toLocaleString('ru-RU')} ₽
                            </Typography>
                            <Typography
                                variant="body2"
                                sx={{ opacity: 0.7, mt: 1 }}
                            >
                                {model.bodyType} · {model.powerHp} hp ·{' '}
                                {model.drive} · {model.fuel}
                            </Typography>
                        </Box>

                        <FormControl fullWidth>
                            <InputLabel>Комплектация</InputLabel>
                            <Select
                                value={activeTrimId}
                                label="Комплектация"
                                onChange={(e) => {
                                    setTrimId(String(e.target.value))
                                    setSelected({})
                                }}
                            >
                                {model.trims.map((t) => (
                                    <MenuItem key={t.id} value={t.id}>
                                        {t.name}{' '}
                                        {t.priceDelta
                                            ? `( +${t.priceDelta.toLocaleString(
                                                  'ru-RU'
                                              )} ₽ )`
                                            : ''}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>

                    <Divider />

                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                        Конфигуратор
                    </Typography>
                    {optLoading && <CircularProgress />}

                    {options && (
                        <Box sx={{ display: 'grid', gap: 2 }}>
                            {Object.entries(options.categories).map(
                                ([cat, opts]) => (
                                    <Card key={cat} variant="outlined">
                                        <CardContent>
                                            <Typography
                                                sx={{ fontWeight: 800, mb: 1 }}
                                            >
                                                {cat}
                                            </Typography>
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    gap: 1,
                                                    flexWrap: 'wrap',
                                                }}
                                            >
                                                {opts.map((o: any) => {
                                                    const picked = (
                                                        selected[cat] ?? []
                                                    ).includes(o.id)
                                                    return (
                                                        <Button
                                                            key={o.id}
                                                            size="small"
                                                            variant={
                                                                picked
                                                                    ? 'contained'
                                                                    : 'outlined'
                                                            }
                                                            onClick={() =>
                                                                handleToggle(
                                                                    cat,
                                                                    o.id
                                                                )
                                                            }
                                                        >
                                                            {o.name}
                                                            {o.price
                                                                ? ` (+${Number(
                                                                      o.price
                                                                  ).toLocaleString(
                                                                      'ru-RU'
                                                                  )} ₽)`
                                                                : ''}
                                                        </Button>
                                                    )
                                                })}
                                            </Box>
                                        </CardContent>
                                    </Card>
                                )
                            )}

                            <Button
                                variant="contained"
                                size="large"
                                onClick={runCalc}
                                disabled={calcState.isLoading}
                            >
                                Рассчитать цену
                            </Button>

                            {calcState.data && (
                                <Card>
                                    <CardContent
                                        sx={{ display: 'grid', gap: 0.5 }}
                                    >
                                        {!calcState.data.isValid && (
                                            <Alert severity="warning">
                                                Выбраны несовместимые опции.
                                            </Alert>
                                        )}
                                        <Typography sx={{ opacity: 0.8 }}>
                                            База:{' '}
                                            {calcState.data.base.toLocaleString(
                                                'ru-RU'
                                            )}{' '}
                                            ₽
                                        </Typography>
                                        <Typography sx={{ opacity: 0.8 }}>
                                            Опции:{' '}
                                            {calcState.data.optionsSum.toLocaleString(
                                                'ru-RU'
                                            )}{' '}
                                            ₽
                                        </Typography>
                                        <Typography
                                            variant="h6"
                                            sx={{ fontWeight: 900 }}
                                        >
                                            Итого:{' '}
                                            {calcState.data.total.toLocaleString(
                                                'ru-RU'
                                            )}{' '}
                                            ₽
                                        </Typography>
                                    </CardContent>
                                </Card>
                            )}
                        </Box>
                    )}

                    <Divider />

                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                        Запись на тест‑драйв
                    </Typography>
                    <TestDriveForm
                        modelId={model.id}
                        trimId={activeTrimId}
                        config={{ optionIds }}
                    />
                </CardContent>
            </Card>
        </Box>
    )
}
