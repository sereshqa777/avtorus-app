import { Container } from '@mui/material'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { HomePage } from './pages/HomePage'
import { CatalogPage } from './pages/CatalogPage'
import { ModelPage } from './pages/ModelPage'
import { FinancingPage } from './pages/FinancingPage'
import { AdminLoginPage } from './pages/admin/AdminLoginPage'
import { AdminLayout } from './pages/admin/AdminLayout'
import { AdminModelsPage } from './pages/admin/AdminModelsPage'
import { AdminConfigPage } from './pages/admin/AdminConfigPage'
import { AdminAuditPage } from './pages/admin/AdminAuditPage'
import { HeroSlider } from './components/HeroSlider'

export default function App() {
    const loc = useLocation()
    const isAdmin = loc.pathname.startsWith('/admin')

    if (isAdmin) {
        return (
            <Routes>
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route
                    path="/admin/models"
                    element={
                        <AdminLayout>
                            <AdminModelsPage />
                        </AdminLayout>
                    }
                />
                <Route
                    path="/admin/config"
                    element={
                        <AdminLayout>
                            <AdminConfigPage />
                        </AdminLayout>
                    }
                />
                <Route
                    path="/admin/audit"
                    element={
                        <AdminLayout>
                            <AdminAuditPage />
                        </AdminLayout>
                    }
                />
                <Route path="/admin" element={<AdminLoginPage />} />
            </Routes>
        )
    }

    return (
        <>
            <Header />
            <Routes>
                <Route path="/" element={<HomePage />} />
            </Routes>
            <Container maxWidth="lg">
                <Routes>
                    <Route path="/catalog" element={<CatalogPage />} />
                    <Route path="/models/:id" element={<ModelPage />} />
                    <Route path="/financing" element={<FinancingPage />} />
                </Routes>
            </Container>
            <Footer />
        </>
    )
}
