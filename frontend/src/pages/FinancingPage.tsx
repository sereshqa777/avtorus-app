import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    TextField,
    Typography,
} from '@mui/material'
import { useState } from 'react'
import { useCreditCalcMutation } from '../store/api'

export function FinancingPage() {
    const [price, setPrice] = useState(8_000_000)
    const [down, setDown] = useState(1_500_000)
    const [term, setTerm] = useState(48)
    const [rate, setRate] = useState(14.9)

    const [calc, state] = useCreditCalcMutation()

    const onCalc = async () => {
        await calc({
            price,
            downPayment: down,
            termMonths: term,
            annualRate: rate,
        }).unwrap()
    }

    return (
        <Box sx={{ display: 'grid', gap: 2 }}>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
                Финансирование
            </Typography>

            <Card>
                <CardContent sx={{ display: 'grid', gap: 2, maxWidth: 620 }}>
                    <Typography sx={{ opacity: 0.8 }}>
                        Предварительный расчет кредита (демо‑формула аннуитета).
                        Для офлайн‑подтверждения нужен менеджер.
                    </Typography>

                    <TextField
                        type="number"
                        label="Цена авто, ₽"
                        value={price}
                        onChange={(e) => setPrice(Number(e.target.value))}
                    />
                    <TextField
                        type="number"
                        label="Первоначальный взнос, ₽"
                        value={down}
                        onChange={(e) => setDown(Number(e.target.value))}
                    />
                    <TextField
                        type="number"
                        label="Срок, месяцев"
                        value={term}
                        onChange={(e) => setTerm(Number(e.target.value))}
                    />
                    <TextField
                        type="number"
                        label="Ставка, % годовых"
                        value={rate}
                        onChange={(e) => setRate(Number(e.target.value))}
                    />

                    <Button
                        variant="contained"
                        size="large"
                        onClick={onCalc}
                        disabled={state.isLoading}
                    >
                        Рассчитать
                    </Button>

                    {state.isError && (
                        <Alert severity="error">Ошибка расчета.</Alert>
                    )}

                    {state.data && (
                        <Card variant="outlined">
                            <CardContent sx={{ display: 'grid', gap: 0.5 }}>
                                <Typography sx={{ opacity: 0.8 }}>
                                    Сумма кредита:{' '}
                                    {state.data.amount.toLocaleString('ru-RU')}{' '}
                                    ₽
                                </Typography>
                                <Typography sx={{ opacity: 0.8 }}>
                                    Ставка: {state.data.rate}%
                                </Typography>
                                <Typography sx={{ opacity: 0.8 }}>
                                    Срок: {state.data.termMonths} мес.
                                </Typography>
                                <Typography
                                    variant="h6"
                                    sx={{ fontWeight: 900 }}
                                >
                                    Платеж:{' '}
                                    {state.data.monthly.toLocaleString('ru-RU')}{' '}
                                    ₽ / мес.
                                </Typography>
                            </CardContent>
                        </Card>
                    )}
                </CardContent>
            </Card>
        </Box>
    )
}
