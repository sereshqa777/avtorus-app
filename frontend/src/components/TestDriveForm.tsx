import { Alert, Box, Button, TextField } from '@mui/material'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useLeadTestDriveMutation } from '../store/api'

const schema = yup.object({
    name: yup.string().min(2).required(),
    phone: yup.string().min(6).required(),
})

type FormValues = yup.InferType<typeof schema>

export function TestDriveForm({
    modelId,
    trimId,
    config,
}: {
    modelId: string
    trimId: string
    config: any
}) {
    const [send, state] = useLeadTestDriveMutation()
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<FormValues>({
        resolver: yupResolver(schema),
        defaultValues: { name: '', phone: '' },
    })

    const onSubmit = async (values: FormValues) => {
        await send({ ...values, modelId, trimId, config }).unwrap()
        reset()
    }

    return (
        <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            sx={{ display: 'grid', gap: 1.5, maxWidth: 520 }}
        >
            {state.isSuccess && (
                <Alert severity="success">
                    Заявка отправлена. Мы свяжемся с вами.
                </Alert>
            )}
            {state.isError && (
                <Alert severity="error">Не удалось отправить заявку.</Alert>
            )}
            <TextField
                label="Имя"
                {...register('name')}
                error={!!errors.name}
                helperText={errors.name?.message}
            />
            <TextField
                label="Телефон"
                {...register('phone')}
                error={!!errors.phone}
                helperText={errors.phone?.message}
            />
            <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={state.isLoading}
            >
                Отправить
            </Button>
        </Box>
    )
}
