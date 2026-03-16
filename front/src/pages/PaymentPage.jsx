import PaymentForm from '../components/webpay/PaymentForm'
import Notification from '../components/ui/Notification'

const PaymentPage = () => {
  return (
    <div className="fade-in">
      <Notification />
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-3">
            Sistema de Pagos Webpay
          </h1>
          <p className="text-gray-600 text-lg">
            Procesa tus pagos de forma segura y rápida
          </p>
        </div>

        <PaymentForm />
      </div>
    </div>
  )
}

export default PaymentPage
