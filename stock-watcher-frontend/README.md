# Stock Watcher Frontend

A modern, responsive React + TypeScript frontend for the Stock Watchlist application, built with Vite, TailwindCSS, Framer Motion, and React Hot Toast.

## Features

- 🎨 Modern, responsive UI with TailwindCSS
- ✨ Smooth animations with Framer Motion
- 🔔 Toast notifications for user feedback
- 📱 Mobile-first responsive design
- ⚡ Fast development with Vite
- 🎯 TypeScript for type safety

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a `.env` file in the root directory (optional):

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

If not set, it defaults to `http://localhost:5000/api`.

### 3. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

## Build for Production

```bash
npm run build
```

The production build will be in the `dist` folder, ready to be deployed to Netlify, Vercel, or any static hosting service.

## Preview Production Build

```bash
npm run preview
```

## Project Structure

```
stock-watcher-frontend/
├── src/
│   ├── App.tsx           # Main application component
│   ├── main.tsx           # Application entry point
│   ├── index.css          # Global styles with TailwindCSS
│   └── config.js          # API configuration
├── public/                # Static assets
├── index.html             # HTML template
├── tailwind.config.js     # TailwindCSS configuration
├── postcss.config.js      # PostCSS configuration
├── vite.config.ts          # Vite configuration
├── tsconfig.json          # TypeScript configuration
└── package.json           # Dependencies and scripts
```

## Technologies Used

- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **TailwindCSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **React Hot Toast** - Toast notifications
- **Axios** - HTTP client

## Features

### Stock Management
- Add stocks to watchlist (1-5 uppercase letters validation)
- View all stocks in a responsive grid layout
- Delete stocks from watchlist
- Real-time feedback with toast notifications

### UI/UX
- Gradient background with glassmorphism cards
- Smooth animations on hover and transitions
- Loading states with spinners
- Empty state messaging
- Responsive design for all screen sizes

## API Integration

The frontend connects to the backend API at `/api/stocks`:

- `GET /api/stocks` - Fetch all stocks
- `POST /api/stocks` - Add a stock
- `DELETE /api/stocks/:name` - Remove a stock

All API calls use Axios and include proper error handling.

## Deployment

### Netlify

1. Build the project: `npm run build`
2. Deploy the `dist` folder to Netlify
3. Set environment variable `VITE_API_BASE_URL` to your backend URL

### Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the project directory
3. Set environment variable `VITE_API_BASE_URL` in Vercel dashboard

### Other Static Hosts

1. Build: `npm run build`
2. Upload the `dist` folder contents
3. Configure environment variables as needed

## Development

- The app uses React 19 with hooks
- All components are functional components
- TypeScript provides type safety throughout
- TailwindCSS classes are used for styling
- Framer Motion handles animations
