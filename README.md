# Project Management System

A modern, full-stack project management application built with **Next.js 16**, **React 19**, **Supabase**, and **Tailwind CSS**.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-blue?logo=react)
![Supabase](https://img.shields.io/badge/Supabase-Database-green?logo=supabase)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)

## Features

- 🏢 **Organizations** - Create and manage multiple organizations
- 📁 **Projects** - Organize work into projects with descriptions and status tracking
- ✅ **Tasks** - Create, assign, and track tasks with priorities and due dates
- 💬 **Comments** - Collaborate with task comments
- 🔐 **Authentication** - Secure user authentication via Supabase Auth
- 🎨 **Modern UI** - Beautiful interface with Radix UI components and Tailwind CSS

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Frontend**: React 19, TypeScript
- **Styling**: Tailwind CSS 4, Radix UI
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or pnpm
- A Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/easycodewithme/ProjectManagementSystem.git
   cd ProjectManagementSystem
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Set up the database**
   
   Run the SQL setup script in your Supabase SQL Editor:
   - Go to your Supabase Dashboard → SQL Editor
   - Copy and run the contents of `scripts/000_setup_all.sql`

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open the app**
   
   Visit [http://localhost:3000](http://localhost:3000)

## Database Schema

The application uses the following tables:

- **organizations** - Company/team entities
- **projects** - Projects belonging to organizations
- **tasks** - Tasks within projects
- **task_comments** - Comments on tasks

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import your repository on [Vercel](https://vercel.com)
3. Add your environment variables in Vercel's dashboard
4. Deploy!

### Environment Variables for Production

Set these in your hosting provider:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Project Structure

```
├── app/                  # Next.js App Router pages
├── components/           # React components
│   └── ui/              # Reusable UI components
├── hooks/               # Custom React hooks
├── lib/                 # Utilities and configurations
│   └── supabase/        # Supabase client setup
├── scripts/             # Database setup scripts
├── styles/              # Global styles
└── public/              # Static assets
```

## License

MIT License - feel free to use this project for your own purposes.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
