import * as React from 'react'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Collapse from '@mui/material/Collapse'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import TextField from '@mui/material/TextField'
import Stack from '@mui/material/Stack'

import AddIcon from '@mui/icons-material/Add'
import CloseIcon from '@mui/icons-material/Close'

type Item = {
    id: string
    title: string
    body: string
}

function BottomCutLines() {
    return (
        <Box
            aria-hidden
            sx={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: { xs: 140, md: 190 },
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
                <path d="M0,0 L1440,0 L1440,220 L0,220 Z" fill="#e7e7e7" />
                <path
                    d="M0,170 L720,220 L1440,170 L1440,220 L0,220 Z"
                    fill="#ffffff"
                />
            </svg>
        </Box>
    )
}

export function TestDriveAccordionSection({
    title = 'Попробуйте автомобиль в деле',
    subtitle = 'Пожалуйста, внимательно оцените все ходовые\nкачества, а также уровень комфорта данного\nавтомобиля во время тест-драйва.',
    items,
    defaultOpenIds,
}: {
    title?: string
    subtitle?: string
    items: Item[]
    defaultOpenIds?: string[]
}) {
    const initialOpen = React.useMemo(() => {
        const set = new Set<string>()
        if (defaultOpenIds?.length) defaultOpenIds.forEach((id) => set.add(id))
        else if (items[0]?.id) set.add(items[0].id)
        return set
    }, [defaultOpenIds, items])

    const [openIds, setOpenIds] = React.useState<Set<string>>(initialOpen)
    const toggle = (id: string) => {
        setOpenIds((prev) => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id)
            else next.add(id)
            return next
        })
    }

    const [modalOpen, setModalOpen] = React.useState(false)

    return (
        <Box
            component="section"
            sx={{
                position: 'relative',
                py: { xs: 7, md: 10 },
                background: '#e7e7e7',
                overflow: 'hidden',
            }}
        >
            <BottomCutLines />

            <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
                {/* Heading */}
                <Box sx={{ textAlign: 'center', mb: { xs: 4, md: 6 } }}>
                    <Typography
                        component="h2"
                        sx={{
                            fontSize: { xs: 28, md: 40 },
                            fontWeight: 900,
                            color: '#111',
                            mb: 2,
                        }}
                    >
                        {title}
                    </Typography>

                    <Typography
                        sx={{
                            whiteSpace: 'pre-line',
                            fontSize: { xs: 14, md: 16 },
                            lineHeight: 1.9,
                            color: 'rgba(0,0,0,0.65)',
                            maxWidth: 520,
                            mx: 'auto',
                        }}
                    >
                        {subtitle}
                    </Typography>
                </Box>
                <Box
                    sx={{
                        width: 'min(760px, 100%)',
                        mx: 'auto',
                        background: '#fff',
                        border: '1px solid rgba(0,0,0,0.10)',
                    }}
                >
                    {items.map((it, idx) => {
                        const isOpen = openIds.has(it.id)

                        return (
                            <Box key={it.id}>
                                <Box
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => toggle(it.id)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ')
                                            toggle(it.id)
                                    }}
                                    sx={{
                                        display: 'grid',
                                        gridTemplateColumns: '1fr auto',
                                        alignItems: 'center',
                                        gap: 2,
                                        px: { xs: 2, md: 3 },
                                        py: { xs: 2.2, md: 2.6 },
                                        cursor: 'pointer',
                                        userSelect: 'none',
                                        outline: 'none',
                                    }}
                                >
                                    <Box>
                                        <Typography
                                            sx={{
                                                fontWeight: 900,
                                                fontSize: { xs: 16, md: 18 },
                                                color: '#111',
                                                lineHeight: 1.2,
                                            }}
                                        >
                                            {it.title}
                                        </Typography>

                                        <Collapse
                                            in={isOpen}
                                            timeout={220}
                                            unmountOnExit
                                        >
                                            <Typography
                                                sx={{
                                                    mt: 1.25,
                                                    fontSize: 13,
                                                    lineHeight: 1.7,
                                                    color: 'rgba(0,0,0,0.65)',
                                                    maxWidth: 560,
                                                }}
                                            >
                                                {it.body}
                                            </Typography>
                                        </Collapse>
                                    </Box>
                                    {isOpen ? (
                                        <IconButton
                                            aria-label="Свернуть"
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                toggle(it.id)
                                            }}
                                            sx={{
                                                width: 44,
                                                height: 44,
                                                background: '#d60000',
                                                color: '#fff',
                                                '&:hover': {
                                                    background: '#c00000',
                                                },
                                            }}
                                        >
                                            <CloseIcon />
                                        </IconButton>
                                    ) : (
                                        <IconButton
                                            aria-label="Развернуть"
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                toggle(it.id)
                                            }}
                                            sx={{
                                                width: 44,
                                                height: 44,
                                                color: 'rgba(0,0,0,0.55)',
                                                '&:hover': {
                                                    background:
                                                        'rgba(0,0,0,0.04)',
                                                },
                                            }}
                                        >
                                            <AddIcon />
                                        </IconButton>
                                    )}
                                </Box>

                                {idx !== items.length - 1 && (
                                    <Box
                                        sx={{
                                            height: 1,
                                            background: 'rgba(0,0,0,0.15)',
                                        }}
                                    />
                                )}
                            </Box>
                        )
                    })}
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}>
                    <Button
                        variant="contained"
                        onClick={() => setModalOpen(true)}
                        sx={{
                            borderRadius: 0,
                            px: 6,
                            py: 1.6,
                            fontWeight: 800,
                            textTransform: 'none',
                            background: '#d60000',
                            '&:hover': { background: '#c00000' },
                            boxShadow: 'none',
                        }}
                    >
                        Забронировать
                    </Button>
                </Box>
            </Container>

            <Dialog
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 2,
                    },
                }}
            >
                <DialogContent sx={{ p: 3 }}>
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            mb: 2,
                        }}
                    >
                        <Typography sx={{ fontWeight: 900, fontSize: 18 }}>
                            Заявка на бронирование
                        </Typography>
                        <IconButton
                            onClick={() => setModalOpen(false)}
                            aria-label="Закрыть"
                        >
                            <CloseIcon />
                        </IconButton>
                    </Box>

                    <Stack spacing={2}>
                        <TextField label="Имя" fullWidth />
                        <TextField label="Телефон" fullWidth />
                        <TextField
                            label="Комментарий (необязательно)"
                            fullWidth
                            multiline
                            minRows={3}
                        />
                        <Button
                            variant="contained"
                            sx={{
                                mt: 1,
                                borderRadius: 1.5,
                                py: 1.2,
                                fontWeight: 900,
                                textTransform: 'none',
                                background: '#d60000',
                                '&:hover': { background: '#c00000' },
                            }}
                            onClick={() => {
                                setModalOpen(false)
                            }}
                        >
                            Отправить
                        </Button>
                    </Stack>
                </DialogContent>
            </Dialog>
        </Box>
    )
}
