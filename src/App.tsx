/* Main App Component - Handles routing (using react-router-dom), query client and other providers - use this file to add all routes */
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AuthProvider } from '@/context/AuthContext'
import { PlayerProvider } from '@/context/PlayerContext'
import Index from './pages/Index'
import Canais from './pages/Canais'
import Assistir from './pages/Assistir'
import Guia from './pages/Guia'
import Favoritos from './pages/Favoritos'
import Historico from './pages/Historico'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Layout from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <PlayerProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner position="top-right" richColors />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<Layout />}>
              <Route path="/" element={<Index />} />
              <Route path="/canais" element={<Canais />} />
              <Route path="/assistir/:slug" element={<Assistir />} />
              <Route path="/guia" element={<Guia />} />

              {/* Protected Routes for personal content */}
              <Route element={<ProtectedRoute />}>
                <Route path="/favoritos" element={<Favoritos />} />
                <Route path="/historico" element={<Historico />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </TooltipProvider>
      </PlayerProvider>
    </AuthProvider>
  </BrowserRouter>
)

export default App
