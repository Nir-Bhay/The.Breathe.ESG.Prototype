# Deploying Breathe ESG

This guide walks you through pushing the codebase to GitHub and deploying the services: the Django REST API on **Render** (coupled with a PostgreSQL database) and the React SPA on **Vercel**.

---

## Part 1: Push Code to GitHub

Since git is already initialized locally, you just need to create a repository on GitHub and push the code up.

1. **Log in to GitHub** and create a new **private** or **public** repository named `breathe-esg`. Do **not** initialize it with a README, `.gitignore`, or license (since these already exist in your local project folder).

2. **Open your local terminal** in the project root directory (`calm-mendel`) and run:
   ```bash
   # Add all files to the staging area
   git add .

   # Commit the workspace code
   git commit -m "feat: complete apple monochrome UI overhaul and add deployment blueprints"

   # Rename branch to main if not already
   git branch -M main

   # Link your local repository to your remote GitHub repository
   # Replace USERNAME with your actual GitHub username
   git remote add origin https://github.com/USERNAME/breathe-esg.git

   # Push to GitHub
   git push -u origin main
   ```

---

## Part 2: Deploy Django Backend on Render

The backend is fully configured for production. It uses **dj-database-url** for dynamic database connections, **WhiteNoise** for static file serving, and **Gunicorn** as the production server. We have also included a `render.yaml` blueprint for 1-click deployments.

### Step 1: Create a Render Blueprint
1. Sign up or log in to [Render](https://render.com/).
2. Click **New +** in the top right and select **Blueprint**.
3. Connect your GitHub account and select your `breathe-esg` repository.
4. Render will automatically parse the `render.yaml` file in your repository:
   - It will provision a **PostgreSQL Database** (`breathe-esg-db`).
   - It will provision a **Python Web Service** (`breathe-esg-backend`) running on your code.
5. Click **Apply** to spin up the infrastructure.

### Step 2: Seed the Production Database
Once Render finishes deploying the database and backend web service:
1. In the Render Dashboard, click on your **breathe-esg-backend** Web Service.
2. In the left menu, select **Shell**.
3. Run the following commands to seed the base emissions factors and create your demo accounts:
   ```bash
   # Seed carbon emission factors
   python manage.py seed_emission_factors

   # Seed default activity records
   python manage.py seed_demo_data

   # Create demo analyst and administrator users
   python manage.py create_demo_users
   ```

Your backend API is now fully live and populated with realistic data! Copy the backend URL (e.g. `https://breathe-esg-backend.onrender.com`).

---

## Part 3: Deploy React Frontend on Vercel

Vercel is the easiest and most performant platform for deploying modern Vite React SPAs. We have included `vercel.json` to automatically handle page refreshes and SPA routing redirects.

### Step 1: Deploy to Vercel
1. Sign up or log in to [Vercel](https://vercel.com/).
2. Click **Add New** > **Project**.
3. Import your `breathe-esg` repository from GitHub.
4. In the configuration page, make the following updates:
   - **Root Directory**: Click *Edit* and select the `frontend` subfolder.
   - **Framework Preset**: Vercel will automatically detect `Vite`.
   - **Build & Development Settings**: Keep defaults (Build command: `npm run build`, Output directory: `dist`).

### Step 2: Add Environment Variables
Under the **Environment Variables** section, add the following key and value:
- **Key**: `VITE_API_URL`
- **Value**: The URL of your deployed Render backend (e.g. `https://breathe-esg-backend.onrender.com`) without a trailing slash.

### Step 3: Deploy
Click **Deploy**. Within less than a minute, your frontend will be live at a custom `.vercel.app` URL!

---

## Credentials Checklist

For manual QA and testing of the deployed environment, use the standard demo accounts created during the database seeding:

### 1. Sustainability Analyst Account (Audit, Upload & Flag Data)
- **Email/Username**: `analyst_demo`
- **Password**: `DemoAnalyst2026!`

### 2. Administrator Account (High-level dashboard & full system write access)
- **Email/Username**: `admin_demo`
- **Password**: `DemoAdmin2026!`

---

## Verifying Deployment Connection

1. Open your deployed Vercel URL.
2. Sign in with the **Sustainability Analyst** credentials.
3. The page should pull real data from your Render PostgreSQL database.
4. Try uploading a sample sheet (found under `/sample_data/` in your repository) or approving a record. The calculations will process instantly via your backend service.
