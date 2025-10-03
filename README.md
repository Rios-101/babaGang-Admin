# BabaGang Admin Dashboard

A modern admin dashboard built with Next.js, TypeScript, and Tailwind CSS for managing the BabaGang e-commerce platform.

## Features

- **Authentication**: Secure login with JWT token-based authentication
- **Dashboard**: Overview of key metrics and quick access to features
- **Image Upload**:
  - Single image upload
  - Multiple images upload
- **Product Management**:
  - View all products
  - Create new products with validation
  - Edit existing products
  - Delete products
  - View detailed product information
- **Order Management**: Create orders with delivery information and payment integration

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Form Validation**: React Hook Form + Zod
- **HTTP Client**: Axios
- **State Management**: React Context API

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Navigate to the project directory:
```bash
cd baba-gang-admin
```

2. Install dependencies:
```bash
npm install
```

3. The `.env.local` file is already configured with:
```env
NEXT_PUBLIC_API_BASE_URL=https://babagang.onrender.com/v1
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### Default Login Credentials

- **Email**: babagang@baba.com
- **Password**: Babatech123@

## Project Structure

```
baba-gang-admin/
├── app/
│   ├── dashboard/
│   │   ├── orders/          # Orders page
│   │   ├── products/        # Products pages (list, create, edit, view)
│   │   ├── upload-single/   # Single image upload
│   │   ├── upload-multiple/ # Multiple images upload
│   │   └── page.tsx         # Dashboard home
│   ├── login/
│   │   └── page.tsx         # Login page
│   ├── layout.tsx           # Root layout with AuthProvider
│   └── page.tsx             # Root page (redirects)
├── components/
│   └── DashboardLayout.tsx  # Dashboard layout with sidebar
├── contexts/
│   └── AuthContext.tsx      # Authentication context
├── lib/
│   └── axios.ts             # Axios instance with interceptors
├── middleware.ts            # Route protection middleware
└── .env.local              # Environment variables
```

## API Endpoints

### Authentication
- **POST** `/admin/auth/login` - Admin login

### Uploads
- **POST** `/uploads/single` - Upload single image
- **POST** `/uploads/multiple` - Upload multiple images

### Products
- **GET** `/products` - Get all products
- **GET** `/products/:id` - Get single product
- **POST** `/products` - Create product
- **PATCH** `/products/:id` - Update product
- **DELETE** `/products/:id` - Delete product

### Orders
- **POST** `/orders` - Create order

## Features in Detail

### Authentication
- JWT token stored in localStorage
- Automatic token injection in API requests
- Route protection with middleware
- Auto-redirect on unauthorized access

### Form Validation
- All forms use Zod schemas for validation
- Real-time error messages
- Type-safe form data with TypeScript

### Image Upload
- Support for single and multiple image uploads
- Preview uploaded images
- Copy URLs to clipboard
- Progress indicators during upload

### Product Management
- Grid view of all products
- Detailed product pages
- Edit form pre-filled with existing data
- Image gallery for products
- Size variants management
- Stock tracking

### Order Management
- Dynamic product fields (add/remove)
- Comprehensive delivery information form
- Payment integration with Stripe
- Order confirmation with payment link

## Development

### Build for Production

```bash
npm run build
```

### Run Production Build

```bash
npm start
```

### Lint Code

```bash
npm run lint
```

## Deploy on Vercel

1. Push your code to GitHub
2. Import the project on [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy

## Environment Variables

- `NEXT_PUBLIC_API_BASE_URL`: Base URL for the API (default: https://babagang.onrender.com/v1)
