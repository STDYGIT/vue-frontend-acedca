# AcedCA Frontend 🎓

This is the Vue 3 frontend for the **AcedCA Academic Resource Hub**. It provides a sleek, modern, glassmorphic UI for CS students to access free Previous Year Questions (PYQs), lecture notes, syllabus files, and video resources organized hierarchically.

The application is fully response, extremely fast (caching via `localStorage`), and includes a highly protected internal CRM for administrators.

---

## 💻 Technology Stack

- **Framework:** Vue 3 (Composition API)
- **Tooling:** Vite
- **Styling:** Tailwind CSS + Vanilla CSS (Custom modern UI patterns) 
- **State Management:** Pinia
- **Routing:** Vue Router
- **Icons:** Lucide-Vue-Next

---

## ✨ Key Features

1. **Course Hierarchy Navigation:** Students navigate deep structures effortlessly: *Course ➔ Semester ➔ Subject ➔ Resource*.
2. **Global Spotlight Search:** Instantaneous cross-platform searching using `CMD + K` equivalent overlay.
3. **Google Authentication:** Secure, quick logins managed by Google OAuth (via Supabase token bridging).
4. **Instant-Cache LCP:** Achieves >90 Lighthouse score by caching API responses for instant "Largest Contentful Paint."
5. **SuperAdmin CRM:** Allows authorized admins to broadcast global emails, manage users, structure courses, and upload resources to Cloudinary.

---

## 🛠 Local Development Setup

To run this beautifully animated frontend on your local machine:

### 1. Requirements
- **Node.js** v18+

### 2. Install Dependencies
```bash
git clone https://github.com/STDYGIT/vue-frontend-acedca.git
cd vue-frontend-acedca
npm install
```

### 3. Setup Environment Variables
Create a `.env` file in the root of the frontend folder and add your credentials:
```env
VITE_GOOGLE_CLIENT_ID=your_google_client_id
Client_Secret=your_google_client_secret
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_KEY=your_supabase_anon_key

# Leave VITE_API_BASE_URL blank. The proxy configuration in vite.config.js 
# routes all /api calls perfectly for local dev!
```

### 4. Start the Dev Server
```bash
npm run dev
```
Navigate to `http://localhost:5173`. 

---

## 🚀 Netlify Deployment Architecture

This framework has been optimized for **zero-config deployment on Netlify**.

### 1. The `_redirects` Proxy Magic
Because our backend (AWS EC2) currently runs on a raw HTTP IP, trying to fetch it via a secure HTTPS Netlify frontend triggers severe browser "Mixed Content" blocks.

To solve this, we use the `public/_redirects` file. Netlify acts as a secure reverse-proxy middleman for our application:
```text
/api/*  http://<AWS_IP>/api/:splat  200!
/* /index.html 200
```
This enables flawless HTTPS → HTTP communication securely with ZERO CORS issues!

### 2. How to Deploy to Netlify
1. Connect this GitHub repository to a new Netlify Site.
2. Netlify will automatically read the `netlify.toml` file and know that the build command is `npm run build` and the output folder is `dist`.
3. In the Netlify dashboard under **Site Configuration > Environment Variables**, you *must* add:
   - `VITE_GOOGLE_CLIENT_ID`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_KEY`
   - `Client_Secret`
   - `VITE_BACKEND_SERVER_TARGET`
   - `VITE_API_BASE_URL`
4. **CRITICAL:** Do *not* add any API URLs here. Leave the API Base URL blank. The `_redirects` file handles all the network routing.
5. Click deploy!
