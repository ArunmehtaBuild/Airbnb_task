# Full-Stack Airbnb Property Page & Reservation Engine (MERN Stack)

A production-grade, pixel-accurate, full-stack recreation of the Airbnb property listing for **"2 BHK Tranquil Bluetique Apartment, Candolim"** in Goa, India, featuring full database persistence with MongoDB Atlas for listings, search autocomplete, and live booking reservations.

---

## 🚀 Live Scope & Features

This application reproduces the complete page up to the end of the **Guest Favourite / Review Breakdown** section with real backend APIs and database operations:

1. **Airbnb Navbar & Expanded Search Experience**:
   - Collapsed pill: `Anywhere | Any week | Add guests` with coral-red search button.
   - Interactive expanded search bar with **Stays** and **Experiences** tabs.
   - Interactive fields: **Where**, **Check in**, **Check out**, and **Who** (guest counter with Adults, Children, Infants, Pets).
   - Dynamic autocomplete suggestions querying MongoDB Atlas: search for **"Goa"**, **"Bali"**, **"Candolim"**, etc. to view matched destinations and active listings with real-time debounced queries.
   - In-page property switching without page reloads.

2. **Sub-Navigation Sticky Bar**:
   - `Photos · Amenities · Reviews · Location` anchor buttons with smooth scrolling.

3. **Property Header**:
   - Title (`2 BHK Tranquil Bluetique Apartment, Candolim`), location (`Candolim, North Goa, India`), and active Share (native navigator/clipboard copy) & Save (wishlist toggle) action buttons.

4. **Photo Gallery Grid**:
   - Authentic 5-image grid with 8px gaps and rounded outer corners, loaded directly from Airbnb's `muscache.com` CDN.
   - "Show all photos" button with 3x3 dot grid icon.
   - Full-screen lightbox modal with keyboard navigation (Left/Right arrow keys, Escape to close) and category tabs.

5. **Property Overview & Details**:
   - `Entire serviced apartment in Goa, India`
   - `5 guests · 2 bedrooms · 2 beds · 2.5 bathrooms`

6. **Guest Favourite Top Badge Card**:
   - Laurel wreath badge, 4.93 rating score with 5 stars, and 165 reviews count.

7. **Host Section**:
   - Host avatar, `Hosted by Arun Mehta`, `Superhost · 7 years hosting`.

8. **Stay Highlights**:
   - Dedicated workspace, Self check-in with keypad, and Great location rating.

9. **About This Space**:
   - Detailed property description with expandable "Show more" toggle modal.

10. **Where You'll Sleep**:
    - Bedroom 1 and Bedroom 2 cards with queen bed indicators.

11. **Amenities Section**:
    - Grid of featured amenities with icons (pool, wifi, workspace, parking, AC, kitchen, etc.).
    - **"Show all 62 amenities"** modal dialog matching the Airbnb reference.

12. **Interactive Calendar Section**:
    - Dynamic nights header (`2 nights in Goa` or calculated from selected dates).
    - Date range indicator (`4 Dec 2026 - 6 Dec 2026`).
    - Two-month calendar view (December 2026 & January 2027) with selectable dates, keyboard shortcut icon, and "Clear dates" action.

13. **Sticky Reservation Card & Live Booking Persistence**:
    - "Prices include all fees" pill banner.
    - Discounted pricing: `₹22,210` crossed out, `₹17,742 for 2 nights`.
    - Real-time dynamic nights calculation based on selected check-in and check-out dates.
    - Check-in (`12/4/2026`), Checkout (`12/6/2026`), and Guests (`1 guest`) selector.
    - **Live MongoDB Atlas Integration on "Reserve"**:
      - Clicking **Reserve** triggers a `POST /api/bookings` request.
      - Dynamic submission state with spinner (`Loader2`).
      - Validates dates (check-out must be after check-in), property ID, and guest count.
      - Automatically inserts a new document in the `bookings` collection in MongoDB Atlas.
      - Displays an interactive **"Reservation Confirmed!"** success modal with property details, dates, total price, and the generated MongoDB `_id` reference.
    - "You won't be charged yet" and "Report this listing" link.

14. **Reviews & Rating Breakdown Section**:
    - Giant **4.93** rating flanked by authentic SVG laurel wreath branches.
    - **Guest favourite** title and *"This home is a guest favourite based on ratings, reviews and reliability"*.
    - **Overall rating distribution chart**:
      - 5 stars: 94% of reviews
      - 4 stars: 5% of reviews
      - 3 stars: 1% of reviews
      - 2 stars: 0% of reviews
      - 1 stars: 0% of reviews
    - **6 Category Rating Cards**:
      - Cleanliness: `4.8`
      - Accuracy: `5.0`
      - Check-in: `4.9`
      - Communication: `5.0`
      - Location: `4.9`
      - Value: `4.9`

---

## 🏗 System Architecture & Data Flow

```mermaid
flowchart TD
    subgraph Frontend ["Frontend (React 19 + Vite + Tailwind CSS v4)"]
        UI["User Interface (App.jsx)"]
        SB["SearchBar.jsx (Live Autocomplete)"]
        BC["BookingCard.jsx (Reserve Button)"]
        CAL["CalendarSection.jsx (Date Picker)"]
        API_CLIENT["propertyApi.js (Fetch Client + Fallback)"]
    end

    subgraph Proxy ["Vite Dev Proxy (:5173)"]
        VITE_PROXY["/api/* -> http://localhost:5000/api/*"]
    end

    subgraph Backend ["Backend (Node.js + Express.js :5000)"]
        SERVER["server.js (Express App)"]
        PROP_ROUTES["routes/propertyRoutes.js"]
        BOOK_ROUTES["routes/bookingRoutes.js"]
        PROP_CTRL["controllers/propertyController.js"]
        BOOK_CTRL["controllers/bookingController.js"]
        ERR_MID["middleware/errorHandler.js"]
    end

    subgraph Database ["MongoDB Atlas (Cloud Database)"]
        PROP_COLL[("properties collection\n(Catalog Data)")]
        BOOK_COLL[("bookings collection\n(Transactional Data)")]
    end

    UI --> SB
    UI --> BC
    UI --> CAL
    SB -->|searchProperties| API_CLIENT
    BC -->|createBooking| API_CLIENT
    API_CLIENT -->|HTTP /api/...| VITE_PROXY
    VITE_PROXY --> SERVER
    SERVER --> PROP_ROUTES
    SERVER --> BOOK_ROUTES
    PROP_ROUTES --> PROP_CTRL
    BOOK_ROUTES --> BOOK_CTRL
    PROP_CTRL -->|Mongoose queries / text search| PROP_COLL
    BOOK_CTRL -->|Mongoose insert / validation| BOOK_COLL
    PROP_CTRL -.->|Error| ERR_MID
    BOOK_CTRL -.->|Error| ERR_MID
```

### End-to-End Execution Flow:

1. **Initial Property Load**:
   - `App.jsx` mounts and calls `fetchProperty("2-bhk-tranquil-bluetique-apartment-candolim")` through `propertyApi.js`.
   - The request hits Vite proxy (`/api/properties/2-bhk-...`), routed to Express on port 5000.
   - `propertyController.getProperty` queries MongoDB Atlas `properties` collection using Mongoose.
   - If MongoDB is connecting or unreachable, `propertyApi.js` seamlessly serves the fallback seed data so the UI never crashes or flashes an empty screen.

2. **Search Autocomplete Flow**:
   - The user types a query (e.g., "Goa" or "Candolim") into `SearchBar.jsx`.
   - `SearchBar` debounces the input and queries `GET /api/properties/search?q=goa`.
   - `propertyController.searchProperties` runs a case-insensitive regex search across `title`, `location`, `city`, and `state`.
   - Matches return instantly to populate the dropdown suggestions.

3. **Booking Reservation Flow**:
   - The user selects dates in `CalendarSection.jsx` or keeps the default Dec 4 - Dec 6 dates.
   - `BookingCard.jsx` dynamically calculates total nights and total price.
   - When the user clicks **Reserve**, `BookingCard` invokes `createBooking()` with:
     ```json
     {
       "propertyId": "6b05ea684d615a696d94c476",
       "propertyTitle": "2 BHK Tranquil Bluetique Apartment, Candolim",
       "propertySlug": "2-bhk-tranquil-bluetique-apartment-candolim",
       "checkIn": "2026-12-04",
       "checkOut": "2026-12-06",
       "nights": 2,
       "guests": { "adults": 1, "children": 0, "infants": 0, "pets": 0 },
       "totalPrice": 17742,
       "guestName": "Arun Mehta",
       "guestEmail": "arun.mehta@example.com"
     }
     ```
   - Express routes the payload to `bookingController.createBooking`.
   - The controller validates date coherence (`checkOut > checkIn`), positive pricing, and required fields.
   - The new booking is saved into MongoDB Atlas `bookings` collection with automatic UTC ISO timestamps (`createdAt`, `updatedAt`).
   - The API returns HTTP `201 Created` with the document (including its generated `_id`).
   - `BookingCard.jsx` catches the response and displays the **"Reservation Confirmed!"** modal showing the booking reference ID.

---

## 🗄️ Database Architecture & Collections

MongoDB Atlas stores two distinct collections designed around separation of concerns:

### 1. `properties` Collection (`models/Property.js`)
- **Purpose**: Catalog model storing listing metadata, descriptions, pricing rules, nested image galleries, and ratings.
- **Access Pattern**: Read-heavy, cached, queried by slug or text search.
- **Key Schemas & Sub-schemas**:
  - `imageSchema`: Embedded sub-document storing image URL, caption, category (e.g., "Living room", "Bedroom"), and aspect ratio.
  - `amenitySchema`: Grouped amenities by category (`bathroom`, `bedroom`, `entertainment`, etc.) with icon keys.
  - `photoTourSectionSchema`: Structured room-by-room photo groupings for the photo lightbox tour.
  - Compound text index on `title`, `city`, `state`, and `location` for high-performance destination matching.

### 2. `bookings` Collection (`models/Booking.js`)
- **Purpose**: Transactional model storing individual reservation orders created when users click **Reserve**.
- **Access Pattern**: Write-heavy, strictly validated, immutable historical records.
- **Key Fields**:
  - `propertyId`: Relational reference (`ObjectId` referencing `Property`).
  - `propertyTitle` & `propertySlug`: Denormalized listing snapshot to preserve historical integrity even if property titles change.
  - `checkIn` & `checkOut`: String dates in `YYYY-MM-DD` format.
  - `nights`: Number of billable nights.
  - `guests`: Sub-document `{ adults, children, infants, pets }`.
  - `totalPrice`: Final total calculated amount in INR (`₹`).
  - `guestName` & `guestEmail`: Customer contact details.
  - `status`: Reservation status enum (`confirmed`, `cancelled`, `pending`).
  - `timestamps`: Automatic Mongoose `createdAt` and `updatedAt` in standard ISO 8601 UTC.

### Why Separate `Property` and `Booking`?
- **High Concurrency & Low Lock Contention**: Updating or inserting bookings does not modify or lock property documents.
- **Relational Integrity**: Each booking holds a reference (`propertyId`) back to the listing while snapshotting pricing and title at the time of purchase.
- **Scalability**: Millions of bookings can be sharded and indexed chronologically without inflating the catalog database.

---

## 🔌 API Endpoints Reference

Base URL: `http://localhost:5000/api` (or `/api` via Vite proxy)

| Method | Endpoint | Description | Request Body | Response Status |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/health` | Server and database health check | None | `200 OK` |
| `GET` | `/properties/search?q=<query>` | Autocomplete search for destinations and titles | None | `200 OK` |
| `GET` | `/properties/:id` | Fetch listing by slug or MongoDB ObjectId | None | `200 OK` / `404 Not Found` |
| `POST` | `/bookings` | Create and persist a new reservation | JSON Booking payload | `201 Created` / `400 Bad Request` |
| `GET` | `/bookings` | Fetch all bookings (sorted by newest first) | None | `200 OK` |
| `GET` | `/bookings/:id` | Fetch single booking by MongoDB `_id` | None | `200 OK` / `404 Not Found` |

---

## 📂 Project Structure

```
fleeguide_task_airbnb/
├── backend/
│   ├── config/
│   │   └── db.js                      # Mongoose connection with DNS fallback & retry
│   ├── controllers/
│   │   ├── bookingController.js       # createBooking, getBookings, getBookingById
│   │   └── propertyController.js      # getProperty & searchProperties
│   ├── middleware/
│   │   └── errorHandler.js            # Central Express error handling middleware
│   ├── models/
│   │   ├── Booking.js                 # Mongoose reservation schema & model
│   │   └── Property.js                # Mongoose listing schema with text search
│   ├── routes/
│   │   ├── bookingRoutes.js           # POST /api/bookings, GET /api/bookings
│   │   └── propertyRoutes.js          # GET /api/properties routes
│   ├── seed/
│   │   └── seed.js                    # Database seeder for Goa & Bali listings
│   ├── server.js                      # Express app entry point & route registration
│   ├── .env                           # MongoDB URI & PORT configuration
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx             # Top navigation bar & user menu
│   │   │   ├── SearchBar.jsx          # Interactive expanded search with autocomplete
│   │   │   ├── SubNav.jsx             # Sticky section anchor bar
│   │   │   ├── PropertyHeader.jsx     # Title, location, Share & Save actions
│   │   │   ├── ImageGallery.jsx       # 5-image grid with 8px gaps
│   │   │   ├── PhotoModal.jsx         # Full-screen lightbox gallery
│   │   │   ├── PropertyOverview.jsx   # Guest count, bedrooms, baths
│   │   │   ├── GuestFavourite.jsx     # Laurel wreath top badge card
│   │   │   ├── HostSection.jsx        # Host profile & superhost badge
│   │   │   ├── HighlightsSection.jsx  # Workspace, check-in, location perks
│   │   │   ├── AboutSection.jsx       # Space description with expand modal
│   │   │   ├── SleepingArrangements.jsx # Bedroom cards with queen bed icons
│   │   │   ├── AmenitiesSection.jsx   # Amenities grid + Show all 62 modal
│   │   │   ├── CalendarSection.jsx    # Interactive Dec 2026 - Jan 2027 calendar
│   │   │   ├── BookingCard.jsx        # Sticky price card & live reservation persistence
│   │   │   └── ReviewBreakdown.jsx    # Giant 4.93, laurel wreaths & 6 category breakdown
│   │   ├── data/
│   │   │   └── photoTourData.js       # Structured photo tour room data
│   │   ├── services/
│   │   │   └── propertyApi.js         # API client for properties & bookings with fallback
│   │   ├── App.jsx                    # Root view orchestrating state & components
│   │   ├── main.jsx                   # Vite React root
│   │   └── index.css                  # Tailwind CSS v4 directives & font styling
│   ├── vite.config.js                 # Vite dev proxy configuration
│   └── package.json
└── README.md
```

---

## 🎨 Styling Architecture: Why `index.css` is Compact

A common question is: *"Why does `index.css` have so few lines if the entire Airbnb UI is styled?"*

- **Tailwind CSS v4 Just-In-Time (JIT) Engine**:
  In Tailwind v4 with `@tailwindcss/vite`, CSS classes are **utility-first** and declared directly inside the JSX components (e.g., `flex`, `items-center`, `rounded-xl`, `border-neutral-200`, `hover:bg-neutral-50`).
- **Zero Runtime Overhead**:
  During `npm run build` or Vite HMR, Vite scans every `.jsx` file, identifies all utility classes used, and generates optimized, purged CSS (`dist/assets/index-*.css`) of ~50KB.
- **Single Source of Truth**:
  `index.css` serves exclusively as the global entry point for `@import "tailwindcss";`, custom font imports (`Circular` font family fallbacks), and smooth-scrolling behaviors.

---

## ⚡ How to Run the Project

### Prerequisites
- Node.js (v18 or higher)
- npm or pnpm
- MongoDB Atlas cluster (or local MongoDB)

### 1. Setup Backend
1. Navigate to the backend directory:
   ```bash
   cd backend
   npm install
   ```
2. Configure `.env` file in `backend/.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/airbnb-clone?retryWrites=true&w=majority
   NODE_ENV=development
   ```
3. (Optional) Seed the database with sample properties:
   ```bash
   node seed/seed.js
   ```
4. Start the backend server:
   ```bash
   npm run dev
   ```
   The backend runs on `http://localhost:5000`.

### 2. Setup Frontend
1. In a second terminal, navigate to the frontend directory:
   ```bash
   cd frontend
   npm install
   ```
2. Start the Vite development server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.

---

## 🧪 Testing the Live Reservation Flow

1. Open `http://localhost:5173`.
2. Scroll to the **Sticky Reservation Card** on the right side.
3. Click the **Reserve** button.
4. Watch the button show a loading spinner while submitting to `POST /api/bookings`.
5. Upon completion, a **"Reservation Confirmed!"** dialog opens displaying:
   - Property Name: `2 BHK Tranquil Bluetique Apartment, Candolim`
   - Dates: `2026-12-04 → 2026-12-06`
   - Total Nights & Price: `2 nights · ₹17,742`
   - Guest Name & Email: `Arun Mehta (arun.mehta@example.com)`
   - MongoDB Booking ID: e.g. `6b0b3bebf77f8c095a1e6206`
6. Open your **MongoDB Atlas Console** -> Cluster0 -> `airbnb-clone` database -> `bookings` collection to see the freshly saved document with timestamps!
