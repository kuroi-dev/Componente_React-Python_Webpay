import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import Header from './components/layout/Header'
import PaymentPage from './pages/PaymentPage'
import ReturnPage from './pages/ReturnPage'
import TransactionListPage from './pages/TransactionListPage'
import TransactionDetailPage from './pages/TransactionDetailPage'

function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    // Inicialización de la app
    console.log('App iniciada - Webpay Component')
  }, [dispatch])

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
        <Header />
        
        <main className="container mx-auto px-4 py-8 max-w-7xl">
          <Routes>
            <Route path="/" element={<PaymentPage />} />
            <Route path="/payment" element={<PaymentPage />} />
            <Route path="/payment/return" element={<ReturnPage />} />
            <Route path="/transactions" element={<TransactionListPage />} />
            <Route path="/transaction/:buyOrder" element={<TransactionDetailPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <footer className="mt-12 py-6 text-center text-gray-600">
          <p className="text-sm">
            © {new Date().getFullYear()} APOFIS - Componente Webpay
          </p>
        </footer>
      </div>
    </Router>
  )
}

export default App
