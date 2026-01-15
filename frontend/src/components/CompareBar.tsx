import {
    Box,
    Button,
    Card,
    CardContent,
    Dialog,
    DialogContent,
    DialogTitle,
    Typography,
} from '@mui/material'
import { useState } from 'react'
import { useAppDispatch, useAppSelector } from '../hooks'
import { clear } from '../store/compareSlice'
import { useGetModelQuery } from '../store/api'

export function CompareBar() {
    const ids = useAppSelector((s) => s.compare.ids)
    const dispatch = useAppDispatch()
    const [open, setOpen] = useState(false)

    if (!ids.length) return null

    return (
        <>
            <Card
                sx={{
                    position: 'sticky',
                    bottom: 16,
                    border: '1px solid rgba(255,255,255,.1)',
                }}
            >
                <CardContent
                    sx={{
                        display: 'flex',
                        gap: 2,
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                    }}
                >
                    <Typography sx={{ fontWeight: 700 }}>
                        Сравнение: {ids.length} / 4
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                            variant="contained"
                            onClick={() => setOpen(true)}
                        >
                            Открыть таблицу
                        </Button>
                        <Button
                            variant="outlined"
                            onClick={() => dispatch(clear())}
                        >
                            Очистить
                        </Button>
                    </Box>
                </CardContent>
            </Card>

            <CompareDialog
                open={open}
                onClose={() => setOpen(false)}
                ids={ids}
            />
        </>
    )
}

function CompareDialog({
    open,
    onClose,
    ids,
}: {
    open: boolean
    onClose: () => void
    ids: string[]
}) {
    const models = ids.map((id) => useGetModelQuery(id))

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg">
            <DialogTitle>Сравнение моделей</DialogTitle>
            <DialogContent dividers>
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: `160px repeat(${ids.length}, 1fr)`,
                        gap: 1,
                    }}
                >
                    <Cell head>Параметр</Cell>
                    {models.map((m, i) => (
                        <Cell key={ids[i]} head>
                            {m.data ? `${m.data.brand} ${m.data.name}` : '...'}
                        </Cell>
                    ))}

                    <Row
                        label="Кузов"
                        values={models.map((m) => m.data?.bodyType ?? '-')}
                    />
                    <Row
                        label="Мощность"
                        values={models.map((m) =>
                            m.data ? `${m.data.powerHp} hp` : '-'
                        )}
                    />
                    <Row
                        label="Привод"
                        values={models.map((m) => m.data?.drive ?? '-')}
                    />
                    <Row
                        label="Топливо"
                        values={models.map((m) => m.data?.fuel ?? '-')}
                    />
                    <Row
                        label="Цена от"
                        values={models.map((m) =>
                            m.data
                                ? `${m.data.basePrice.toLocaleString(
                                      'ru-RU'
                                  )} ₽`
                                : '-'
                        )}
                    />
                </Box>
            </DialogContent>
        </Dialog>
    )
}

function Row({ label, values }: { label: string; values: string[] }) {
    return (
        <>
            <Cell head>{label}</Cell>
            {values.map((v, i) => (
                <Cell key={i}>{v}</Cell>
            ))}
        </>
    )
}

function Cell({ children, head }: any) {
    return (
        <Box
            sx={{
                p: 1.25,
                border: '1px solid rgba(255,255,255,.08)',
                borderRadius: 2,
                background: head ? 'rgba(255,255,255,.04)' : 'transparent',
                fontWeight: head ? 700 : 500,
                opacity: head ? 1 : 0.9,
            }}
        >
            {children}
        </Box>
    )
}
