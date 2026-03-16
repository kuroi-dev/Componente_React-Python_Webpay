import { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { hideNotification } from '../../store/slices/uiSlice'

const Notification = () => {
  const notification = useSelector((state) => state.ui.notification)
  const dispatch = useDispatch()

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        dispatch(hideNotification())
      }, notification.duration || 3000)

      return () => clearTimeout(timer)
    }
  }, [notification, dispatch])

  if (!notification) return null

  const typeStyles = {
    success: 'bg-green-500 border-green-600',
    error: 'bg-red-500 border-red-600',
    warning: 'bg-yellow-500 border-yellow-600',
    info: 'bg-blue-500 border-blue-600',
  }

  const typeIcons = {
    success: '✓',
    error: '✗',
    warning: '⚠',
    info: 'ℹ',
  }

  return (
    <div className="fixed top-4 right-4 z-50 animate-in fade-in slide-in-from-top-5 duration-300">
      <div
        className={`${
          typeStyles[notification.type] || typeStyles.info
        } text-white px-6 py-4 rounded-lg shadow-lg border-l-4 min-w-[300px] max-w-md`}
      >
        <div className="flex items-start space-x-3">
          <span className="text-2xl flex-shrink-0">
            {typeIcons[notification.type] || typeIcons.info}
          </span>
          <div className="flex-1">
            <p className="font-medium">{notification.message}</p>
          </div>
          <button
            onClick={() => dispatch(hideNotification())}
            className="text-white hover:text-gray-200 flex-shrink-0"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Notification
