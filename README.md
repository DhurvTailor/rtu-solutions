## Free PDF trial configuration

The trial is off unless the server environment explicitly sets the flag to true.

    FREE_PDF_TRIAL_ENABLED=false

Restart the local server after changing the flag. On a managed host, set it in the target environment for the approved release. The setting requires no database migration. A stored paid purchase still grants access. Existing trial history is preserved, but trial history grants access only while the feature is enabled. The legacy standalone redemption endpoint stays retired.

Install optional Node dependencies for the preview renderer and use Node.js 22.13 or later. Before release, verify the largest paid PDF streams successfully on the target host. Confirm the Azure container is private and the Razorpay sandbox passes purchase, capture, and retry checks. Review any CDN cache of the old media endpoints and arrange invalidation where needed. Existing Azure links can remain valid until they expire. If immediate revocation is required, coordinate Azure signing credential rotation with the storage owner.

📦web

 ┃ ┣ 📂app
 ┃ ┃ ┣ 📂(website)
 ┃ ┃ ┃ ┣ 📂about
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📂blog
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📂cgpa
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📂checkout
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📂contact
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📂login
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📂privacy-policy
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📂profile
 ┃ ┃ ┃ ┃ ┣ 📂history
 ┃ ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┃ ┣ 📂purchases
 ┃ ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┃ ┣ 📂student-info
 ┃ ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📂refund-policy
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📂register
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📂rtu-solutions
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📂solutions
 ┃ ┃ ┃ ┃ ┣ 📂new
 ┃ ┃ ┃ ┃ ┗ 📂[id]
 ┃ ┃ ┃ ┃ ┃ ┣ 📜page.jsx
 ┃ ┃ ┃ ┃ ┃ ┗ 📜SolutionDetailClient.jsx
 ┃ ┃ ┃ ┣ 📂terms
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📜layout.tsx
 ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┣ 📂admin
 ┃ ┃ ┃ ┣ 📂branches
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📂degrees
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📂semesters
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📂solutions
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📂subjects
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📂users
 ┃ ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┃ ┣ 📜layout.tsx
 ┃ ┃ ┃ ┗ 📜page.jsx
 ┃ ┃ ┣ 📂api
 ┃ ┃ ┃ ┣ 📂auth
 ┃ ┃ ┃ ┃ ┗ 📂[...nextauth]
 ┃ ┃ ┃ ┃ ┃ ┗ 📜route.ts
 ┃ ┃ ┃ ┣ 📂branch
 ┃ ┃ ┃ ┃ ┗ 📜route.js
 ┃ ┃ ┃ ┣ 📂dashboard
 ┃ ┃ ┃ ┃ ┗ 📜route.js
 ┃ ┃ ┃ ┣ 📂degrees
 ┃ ┃ ┃ ┃ ┗ 📜route.js
 ┃ ┃ ┃ ┣ 📂download
 ┃ ┃ ┃ ┃ ┣ 📂trial
 ┃ ┃ ┃ ┃ ┃ ┗ 📜route.js
 ┃ ┃ ┃ ┃ ┗ 📜route.ts
 ┃ ┃ ┃ ┣ 📂downloads
 ┃ ┃ ┃ ┃ ┗ 📂history
 ┃ ┃ ┃ ┃ ┃ ┗ 📜route.js
 ┃ ┃ ┃ ┣ 📂payment
 ┃ ┃ ┃ ┃ ┣ 📂create-order
 ┃ ┃ ┃ ┃ ┃ ┗ 📜route.ts
 ┃ ┃ ┃ ┃ ┣ 📂verify
 ┃ ┃ ┃ ┃ ┃ ┗ 📜route.ts
 ┃ ┃ ┃ ┃ ┗ 📂webhook
 ┃ ┃ ┃ ┃ ┃ ┗ 📜route.ts
 ┃ ┃ ┃ ┣ 📂preview
 ┃ ┃ ┃ ┃ ┗ 📜route.ts
 ┃ ┃ ┃ ┣ 📂profile
 ┃ ┃ ┃ ┃ ┗ 📂student-info
 ┃ ┃ ┃ ┃ ┃ ┗ 📜route.js
 ┃ ┃ ┃ ┣ 📂purchases
 ┃ ┃ ┃ ┃ ┗ 📂my
 ┃ ┃ ┃ ┃ ┃ ┗ 📜route.js
 ┃ ┃ ┃ ┣ 📂reference
 ┃ ┃ ┃ ┃ ┗ 📜route.ts
 ┃ ┃ ┃ ┣ 📂semesters
 ┃ ┃ ┃ ┃ ┗ 📜route.js
 ┃ ┃ ┃ ┣ 📂solutions
 ┃ ┃ ┃ ┃ ┗ 📜route.js
 ┃ ┃ ┃ ┣ 📂stats
 ┃ ┃ ┃ ┃ ┗ 📜route.js
 ┃ ┃ ┃ ┣ 📂subjects
 ┃ ┃ ┃ ┃ ┗ 📜route.js
 ┃ ┃ ┃ ┣ 📂testimonials
 ┃ ┃ ┃ ┃ ┗ 📜route.js
 ┃ ┃ ┃ ┣ 📂thumbnail
 ┃ ┃ ┃ ┃ ┗ 📜route.ts
 ┃ ┃ ┃ ┣ 📂upload
 ┃ ┃ ┃ ┃ ┗ 📜route.ts
 ┃ ┃ ┃ ┣ 📂upload-url
 ┃ ┃ ┃ ┃ ┗ 📜route.ts
 ┃ ┃ ┃ ┣ 📂user
 ┃ ┃ ┃ ┃ ┣ 📂trial-status
 ┃ ┃ ┃ ┃ ┃ ┗ 📜route.js
 ┃ ┃ ┃ ┃ ┗ 📂welcome-status
 ┃ ┃ ┃ ┃ ┃ ┗ 📜route.js
 ┃ ┃ ┃ ┣ 📂users
 ┃ ┃ ┃ ┃ ┗ 📜route.js
 ┃ ┃ ┃ ┗ 📂youtube
 ┃ ┃ ┃ ┃ ┗ 📜route.js
 ┃ ┃ ┣ 📜globals.css
 ┃ ┃ ┣ 📜layout.tsx
 ┃ ┃ ┣ 📜not-found.jsx
 ┃ ┃ ┣ 📜robots.ts
 ┃ ┃ ┗ 📜sitemap.ts
 ┃ ┣ 📂lib
 ┃ ┃ ┣ 📜authOptions.ts
 ┃ ┃ ┣ 📜azureBlob.ts
 ┃ ┃ ┣ 📜db.js
 ┃ ┃ ┣ 📜trialService.js
 ┃ ┃ ┗ 📜utils.ts
 ┃ ┣ 📂public
 ┃ ┃ ┣ 📂l
 ┃ ┃ ┣ 📜hero.webp
 ┃ ┃ ┣ 📜logo.jpg
 ┃ ┃ ┗ 📜openapi.json
 ┃ ┣ 📂services
 ┃ ┃ ┣ 📜branchService.js
 ┃ ┃ ┣ 📜degreeService.js
 ┃ ┃ ┣ 📜downloadHistoryService.js
 ┃ ┃ ┣ 📜purchaseService.js
 ┃ ┃ ┣ 📜semesterService.js
 ┃ ┃ ┣ 📜solutionService.js
 ┃ ┃ ┣ 📜subjectService.js
 ┃ ┃ ┗ 📜userService.js
 ┃ ┣ 📂src
 ┃ ┃ ┣ 📂admin
 ┃ ┃ ┃ ┣ 📜AdminLayout.jsx
 ┃ ┃ ┃ ┣ 📜AdminNavbar.jsx
 ┃ ┃ ┃ ┣ 📜AdminSidebar.jsx
 ┃ ┃ ┃ ┣ 📜BranchForm.jsx
 ┃ ┃ ┃ ┣ 📜DegreeForm.jsx
 ┃ ┃ ┃ ┣ 📜SemesterForm.jsx
 ┃ ┃ ┃ ┣ 📜SolutionForm.jsx
 ┃ ┃ ┃ ┣ 📜SubjectForm.jsx
 ┃ ┃ ┃ ┗ 📜UserTable.jsx
 ┃ ┃ ┣ 📂components
 ┃ ┃ ┃ ┣ 📂ui
 ┃ ┃ ┃ ┃ ┣ 📜button.tsx
 ┃ ┃ ┃ ┃ ┣ 📜card.tsx
 ┃ ┃ ┃ ┃ ┣ 📜input.tsx
 ┃ ┃ ┃ ┃ ┣ 📜select.tsx
 ┃ ┃ ┃ ┃ ┗ 📜table.tsx
 ┃ ┃ ┃ ┣ 📜AuthProvider.jsx
 ┃ ┃ ┃ ┣ 📜BlogCard.jsx
 ┃ ┃ ┃ ┣ 📜CgpaCalculator.jsx
 ┃ ┃ ┃ ┣ 📜Footer.jsx
 ┃ ┃ ┃ ┣ 📜Hero.jsx
 ┃ ┃ ┃ ┣ 📜Loader.jsx
 ┃ ┃ ┃ ┣ 📜Navbar.jsx
 ┃ ┃ ┃ ┣ 📜Notes.jsx
 ┃ ┃ ┃ ┣ 📜ProfileDropdown.jsx
 ┃ ┃ ┃ ┣ 📜Sidebar.jsx
 ┃ ┃ ┃ ┣ 📜StatsCounter.jsx
 ┃ ┃ ┃ ┣ 📜Testimonials.jsx
 ┃ ┃ ┃ ┣ 📜WelcomePopup.jsx
 ┃ ┃ ┃ ┗ 📜Youtubevideo.tsx
 ┃ ┃ ┗ 📂data
 ┃ ┃ ┃ ┣ 📜rtuSubjects.js
 ┃ ┃ ┃ ┗ 📜socialStats.js
 ┃ ┣ 📂types
 ┃ ┃ ┗ 📜next-auth.d.ts
 ┃ ┣ 📜.env
 ┃ ┣ 📜.gitignore
 ┃ ┣ 📜AGENTS.md
 ┃ ┣ 📜API.md
 ┃ ┣ 📜backup.sql
 ┃ ┣ 📜CLAUDE.md
 ┃ ┣ 📜components.json
 ┃ ┣ 📜eslint.config.mjs
 ┃ ┣ 📜next-env.d.ts
 ┃ ┣ 📜next.config.ts
 ┃ ┣ 📜package-lock.json
 ┃ ┣ 📜package.json
 ┃ ┣ 📜postcss.config.mjs
 ┃ ┣ 📜README.md
 ┃ ┗ 📜tsconfig.json















Abhi tak jo components humne banaye hain (Navbar, Footer, Hero, SubjectCard, NoteCard, VideoCard, BlogCard, SearchBar, Sidebar, Loader), unke liye ye packages install kar lo:

npm install react-icons

Agar Tailwind abhi install nahi hai:

npm install tailwindcss @tailwindcss/postcss postcss

Agar future me MySQL use karna hai:

npm install prisma @prisma/client

Prisma initialize:

npx prisma init

Agar Login System banana hai:

npm install next-auth

(Auth.js latest version baad me add karenge)

Agar Payment Gateway lagana hai:

npm install razorpay

Agar Forms handle karne hain:

npm install react-hook-form

Agar Validation chahiye:

npm install zod

Agar Notifications (Toast) chahiye:

npm install react-hot-toast

Agar Loading Animation aur Advanced Animations chahiye:

npm install framer-motion
Mere hisab se abhi ek hi command chala do
npm install react-icons react-hook-form react-hot-toast framer-motion zod
Database aur Payment baad me
npm install prisma @prisma/client razorpay next-auth
Current Phase (Frontend Only)

Tumhe abhi sirf ye chahiye:

npm install react-icons react-hot-toast framer-motion




npx shadcn@latest init
