# Warehouse Management System - Frontend

Frontend application built with Next.js, TypeScript, Tailwind CSS, and Zustand.

## Getting Started

### Prerequisites

- Node.js 18+ 
- Backend server running on `http://localhost:3001` (or update `.env.local`)

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env.local` file in the root of the `frontend` directory:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001/api
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State Management:** Zustand
- **Data Fetching:** Axios
- **UI Icons:** Lucide React
- **Charts:** Recharts

## Project Structure

```
src/
├── app/              # Next.js App Router pages and layouts
├── components/       # Reusable UI components
├── lib/              # Utility functions and configurations (e.g., axios)
└── store/            # Zustand global state stores
```

## Default Test Credentials

- **Admin:** `admin` / `admin123`
- **User:** `user1` / `user123`