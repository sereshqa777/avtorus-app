import {
    Card,
    CardActionArea,
    CardContent,
    CardMedia,
    Chip,
    Stack,
    Typography,
    Button,
    Box,
} from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { CarModelListItem } from '../store/api'
import { useAppDispatch, useAppSelector } from '../hooks'
import { toggle } from '../store/compareSlice'

export function CarCard({ model }: { model: CarModelListItem }) {
    const dispatch = useAppDispatch()
    const compareIds = useAppSelector((s) => s.compare.ids)
    const inCompare = compareIds.includes(model.id)

    return (
        <Card sx={{ overflow: 'hidden' }}>
            <CardActionArea component={RouterLink} to={`/models/${model.id}`}>
                {model.imageUrl ? (
                    <CardMedia
                        component="img"
                        height="170"
                        image={model.imageUrl}
                        alt={`${model.brand} ${model.name}`}
                    />
                ) : (
                    <Box
                        sx={{
                            height: 170,
                            background: 'rgba(255,255,255,.06)',
                        }}
                    />
                )}
                <CardContent>
                    <Typography sx={{ fontWeight: 800 }}>
                        {model.brand} {model.name}
                    </Typography>
                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{ mt: 1, flexWrap: 'wrap' }}
                    >
                        <Chip size="small" label={model.bodyType} />
                        <Chip size="small" label={`${model.powerHp} hp`} />
                        <Chip size="small" label={model.drive} />
                    </Stack>
                    <Typography sx={{ mt: 1, opacity: 0.85 }}>
                        от {model.basePrice.toLocaleString('ru-RU')} ₽
                    </Typography>
                </CardContent>
            </CardActionArea>
            <CardContent sx={{ pt: 0 }}>
                <Button
                    fullWidth
                    variant={inCompare ? 'contained' : 'outlined'}
                    onClick={() => dispatch(toggle(model.id))}
                >
                    {inCompare ? 'В сравнении' : 'Сравнить'}
                </Button>
            </CardContent>
        </Card>
    )
}
