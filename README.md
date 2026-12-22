# 🛒 Lemici – Grocery Ordering App

A modern grocery ordering mobile application built using React Native and Expo. The application provides a smooth shopping experience with product browsing, real-time search, product details, cart management, offline caching and persistent storage.

This project was developed as part of the Lemici React Native Internship Assignment.

---

## 🚀 Features

### 🏠 Home Screen
- Premium grocery shopping interface
- Two-column product grid
- Product images, names, categories and prices
- Add to Cart functionality
- Infinite scrolling with pagination
- Pull-to-refresh
- Loading, empty and error states

### 🔍 Product Search
- Debounced search with a 400–500ms delay
- Search by product name
- Case-insensitive search
- Clear search functionality
- Protection against outdated API responses
- Loading and no-results states

### 📦 Product Details
- Dedicated product details screen
- Product image and description
- Category, price and unit
- Product rating
- Add to Cart functionality

### 🛍️ Shopping Cart
- Add and remove products
- Increase and decrease quantities
- Automatic subtotal calculation
- Total cart amount
- Total item count
- Persistent cart using AsyncStorage
- Empty cart state

### 📶 Offline Support
- Internet connectivity detection
- Cached product data
- Locally bundled product images
- Offline cart access
- Cart persistence after app restart
- Graceful handling of network failures

### 🖼️ Product Image Optimization
- Locally bundled product images
- Optimized image loading
- Category-specific fallback placeholders
- Consistent images across home, details and cart
- Reduced dependency on external image APIs
- Offline image availability

### 🎨 UI/UX Design
- Modern grocery shopping interface
- Consistent colour palette
- Custom vector icons
- Safe area support
- Responsive mobile layout
- Smooth scrolling
- Reusable UI components
- Android-friendly design

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React Native | Mobile application development |
| Expo | Development and build tools |
| TypeScript | Type-safe development |
| JavaScript | Application logic |
| Bun | Package management |
| Zustand | Global state management |
| AsyncStorage | Persistent local storage |
| Expo Router | Screen navigation |
| FlatList | Optimized product rendering |
| Vector Icons | UI icons |
| Git & GitHub | Version control |

---

## 📁 Project Structure

```text
grocery-app/
│
├── app/
│   ├── index.tsx
│   ├── _layout.tsx
│   └── ...
│
├── assets/
│   ├── products/
│   ├── images/
│   └── icons/
│
├── src/
│   ├── components/
│   ├── services/
│   ├── store/
│   ├── hooks/
│   ├── types/
│   └── utils/
│
├── package.json
├── app.json
├── bun.lock
├── README.md
├── BUGFIX.md
├── DECISIONS.md
├── AI_LOG.md
└── .gitignore
```

---

## ⚙️ Installation and Setup

### 1. Prerequisites

Install the following:

- Node.js
- Bun
- Git
- Expo Go on your Android device

### 2. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/lemici-grocery-app.git
```

### 3. Open the Project

```bash
cd lemici-grocery-app
```

### 4. Install Dependencies

```bash
bun install
```

### 5. Start the Application

```bash
bunx expo start
```

### 6. Run on Android

- Open Expo Go on your Android device.
- Scan the QR code displayed in the terminal.
- Ensure your phone and computer are connected to the same Wi-Fi network.

Alternatively, use an Android emulator.

```bash
bunx expo start --android
```

---

## 🔌 Simulated API

The application uses a simulated grocery API to demonstrate real-world network behaviour.

### API Characteristics

- Approximately 200 generated grocery products
- Random response delay between 300–1500ms
- Approximately 15% simulated request failures
- 20 products per page
- Product search functionality
- Duplicate product IDs
- Missing product images
- Null product prices

The application handles these conditions without crashing.

---

## 🔄 Pagination

Products are loaded incrementally using FlatList.

- Loads 20 products per page.
- Automatically fetches the next page when scrolling.
- Prevents duplicate pagination requests.
- Displays a footer loading indicator.
- Supports pull-to-refresh.
- Retains existing products during loading.

---

## 🔎 Search Architecture

```text
User enters search text
         ↓
400–500ms debounce
         ↓
Search API request
         ↓
Validate latest request
         ↓
Display matching products
```

Stale responses are ignored to prevent incorrect search results when users type quickly.

---

## 🛒 Cart Architecture

The cart uses Zustand for global state management and AsyncStorage for persistence.

```text
Add to Cart
     ↓
Zustand Store
     ↓
Update Cart State
     ↓
AsyncStorage
     ↓
Restore on App Restart
```

If storage fails, the cart remains available in memory during the current session.

---

## 📶 Offline Architecture

When the internet connection is unavailable:

- Cached products are displayed.
- Locally bundled images remain available.
- Existing cart items are preserved.
- Users can continue managing their cart.
- Network errors are handled gracefully.

---

## ⚡ Performance Optimization

- FlatList virtualization
- Debounced search
- Local product image assets
- Product data caching
- Duplicate request prevention
- Stable product keys
- Memoized components where appropriate
- Optimized component rendering
- Background data refresh
- Lightweight image placeholders

---

## 🐛 Bug Fixing Assignment

The project includes a separate bug-fixing exercise covering:

- Missing useEffect dependencies
- Interval cleanup
- Stale state updates
- Direct state mutation
- Duplicate state updates
- Incorrect FlatList keys
- Case-sensitive search
- Missing loading and error handling

Refer to `BUGFIX.md` for the detailed explanation and `OrderList.fixed.jsx` for the corrected implementation.

---

## 🧪 Testing Checklist

- [ ] Initial product loading
- [ ] Infinite scrolling
- [ ] Pull-to-refresh
- [ ] Search debounce
- [ ] Search race-condition handling
- [ ] Product details navigation
- [ ] Add to cart
- [ ] Remove from cart
- [ ] Quantity updates
- [ ] Cart total calculation
- [ ] Cart persistence
- [ ] API failure and retry
- [ ] Missing image handling
- [ ] Null price handling
- [ ] Duplicate ID handling
- [ ] Offline functionality
- [ ] Android compatibility

---

## 📚 Assignment Documentation

| File | Description |
|---|---|
| README.md | Project overview and setup |
| BUGFIX.md | Bug analysis and fixes |
| OrderList.fixed.jsx | Corrected component |
| DECISIONS.md | Technical decisions and architecture |
| AI_LOG.md | AI-assisted development log |
| IMAGE_CREDITS.md | Product image sources and attribution |

---

## 📱 Android Application

**Platform:** Android

**Framework:** React Native with Expo

**Build:** Expo / Android APK

---

## 🎥 Project Walkthrough

Add the project demonstration video link here.

---

## 📦 APK Download

Add the Android APK or Expo installation link here.

---

## 🔮 Future Improvements

- User authentication
- Payment gateway integration
- Order history
- Wishlist functionality
- Product filtering and sorting
- Barcode scanning
- Order tracking
- Backend integration
- Improved product image coverage

---

## 🤖 AI Assistance

AI tools were used to assist with development, debugging, UI improvements, performance optimization and documentation.

All AI-assisted changes were reviewed and adapted to the project requirements.

Refer to `AI_LOG.md` for the development interaction history.

---

## 📄 Image Credits

Product images are sourced from appropriately licensed resources.

Refer to `IMAGE_CREDITS.md` for individual image sources and attribution.

---

## 👨‍💻 Developer

Developed as part of the **Lemici React Native Internship Assignment**.

---

## 📜 License

This project was created for educational and internship evaluation purposes.
