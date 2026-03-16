# Webpay Frontend - React + Redux + React Query + Tailwind

Frontend moderno para el sistema de pagos Webpay con React, Redux Toolkit, React Query y Tailwind CSS.

## 🚀 Tecnologías

- **React 18** - Framework UI
- **Redux Toolkit** - Gestión de estado global
- **React Query (TanStack Query)** - Gestión de estado del servidor y caché
- **React Router v6** - Enrutamiento
- **Tailwind CSS** - Framework CSS utility-first
- **Vite** - Build tool y dev server
- **Axios** - Cliente HTTP

## 📁 Estructura del Proyecto

```
front/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   └── Header.jsx
│   │   ├── ui/
│   │   │   ├── LoadingSpinner.jsx
│   │   │   └── Notification.jsx
│   │   └── webpay/
│   │       ├── PaymentForm.jsx
│   │       └── TransactionResult.jsx
│   ├── config/
│   │   └── api.config.js
│   ├── hooks/
│   │   └── useWebpay.js
│   ├── pages/
│   │   ├── PaymentPage.jsx
│   │   ├── ReturnPage.jsx
│   │   ├── TransactionDetailPage.jsx
│   │   └── TransactionListPage.jsx
│   ├── services/
│   │   └── api/
│   │       ├── axiosInstance.js
│   │       └── webpayApi.js
│   ├── store/
│   │   ├── slices/
│   │   │   ├── transactionSlice.js
│   │   │   └── uiSlice.js
│   │   └── store.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## 🛠️ Instalación

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   ```bash
   cp .env.example .env
   ```
   
   Edita `.env` con la URL de tu backend:
   ```env
   VITE_API_URL=http://localhost:8000
   VITE_API_BASE_PATH=/api/webpay
   ```

3. **Ejecutar en desarrollo:**
   ```bash
   npm run dev
   ```
   
   La aplicación estará disponible en `http://localhost:3000`

4. **Compilar para producción:**
   ```bash
   npm run build
   ```

## 🎯 Características

### Redux Toolkit
- **Store centralizado** con slices para transacciones y UI
- **Acciones y reducers** tipados y optimizados
- **DevTools** integradas para debugging

### React Query
- **Caché automático** de datos del servidor
- **Revalidación inteligente** de datos
- **Estados de loading/error** gestionados automáticamente
- **Mutaciones optimistas** para mejor UX
- **DevTools** para inspeccionar queries

### Tailwind CSS
- **Utility-first** CSS framework
- **Diseño responsive** mobile-first
- **Componentes reutilizables** con clases personalizadas
- **Tema personalizado** con colores primary/secondary
- **Animaciones** y transiciones suaves

### Comunicación con Backend
- **Axios interceptors** para manejo global de errores
- **Proxy configurado** en Vite para desarrollo
- **CORS** manejado correctamente
- **Validación de datos** antes de enviar al backend

## 📄 Páginas

### Payment Page (`/payment`)
- Formulario de creación de pagos
- Validación en tiempo real
- Auto-generación de IDs únicos
- Datos de prueba con un click

### Return Page (`/payment/return`)
- Confirmación automática de pago
- Visualización de resultados
- Impresión de comprobantes

### Transaction List (`/transactions`)
- Lista de todas las transacciones
- Filtros por estado
- Vista tabular responsive
- Paginación

### Transaction Detail (`/transaction/:buyOrder`)
- Detalles completos de una transacción
- Todos los datos de Webpay
- Navegación hacia atrás

## 🎨 Componentes Reutilizables

### UI Components
- **LoadingSpinner** - Indicador de carga con tamaños configurables
- **Notification** - Sistema de notificaciones toast con Redux
- **Header** - Barra de navegación con logo y menú

### Webpay Components
- **PaymentForm** - Formulario completo de pago con validación
- **TransactionResult** - Visualización de resultados de transacción

## 🔧 Hooks Personalizados

### `useWebpay`
```javascript
const { createTransaction, confirmTransaction, isCreating, isConfirming } = useWebpay()
```

### `useTransaction(buyOrder)`
```javascript
const { data, isLoading, error } = useTransaction('ORDER-123')
```

### `useTransactions(params)`
```javascript
const { data, isLoading } = useTransactions({ status: 'approved', limit: 20 })
```

## 🌐 API Integration

Todas las llamadas al backend se realizan a través de:
- **axiosInstance** - Cliente HTTP configurado
- **webpayApi** - Métodos específicos de Webpay
- **React Query hooks** - Gestión de estado y caché

## 🎨 Estilos y Tema

### Colores Personalizados
```javascript
primary: {
  500: '#667eea',  // Azul principal
  600: '#5568d3',
  // ...
}
secondary: {
  500: '#764ba2',  // Púrpura
  // ...
}
```

### Clases Utilitarias Personalizadas
- `.btn-primary` - Botón principal con gradiente
- `.btn-secondary` - Botón secundario
- `.input-field` - Campo de entrada estilizado
- `.card` - Tarjeta con sombra
- `.label` - Etiqueta de formulario

## 📱 Responsive Design

Todos los componentes son completamente responsive:
- **Mobile first** approach
- **Breakpoints** de Tailwind (sm, md, lg, xl)
- **Tablas** scrollables en móvil
- **Formularios** adaptables

## 🔍 DevTools

### Redux DevTools
Inspecciona el estado global de Redux en el navegador.

### React Query DevTools
Visualiza queries, mutations y caché en tiempo real.

## 🚀 Scripts Disponibles

```bash
npm run dev       # Servidor de desarrollo
npm run build     # Build de producción
npm run preview   # Preview del build
npm run lint      # Linter de código
```

## 📦 Dependencias Principales

- `react` - ^18.2.0
- `react-redux` - ^9.0.4
- `@reduxjs/toolkit` - ^2.0.1
- `@tanstack/react-query` - ^5.14.2
- `react-router-dom` - ^6.21.0
- `axios` - ^1.6.2
- `tailwindcss` - ^3.4.0

## 🔐 Seguridad

- Validación de formularios en cliente
- Sanitización de datos antes de enviar
- Manejo seguro de tokens
- HTTPS en producción (recomendado)

## 📝 Notas de Desarrollo

- El puerto por defecto es **3000**
- El backend debe estar corriendo en **8000**
- El proxy de Vite redirige `/api` al backend
- Las variables de entorno deben empezar con `VITE_`

---

**Desarrollado con ❤️ para APOFIS**
