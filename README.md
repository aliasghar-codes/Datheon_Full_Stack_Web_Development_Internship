# Datheon Full Stack Web Development Internship

This repository has the projects I completed for the Datheon Full Stack Web Development Internship. All three are built with plain HTML, CSS and JavaScript. There is no framework, no build step and no backend, so each one runs by just opening its `index.html` in a browser.

**Author:** Ali Asghar

## Projects

| Project | What it is | Data source |
| --- | --- | --- |
| [Task Manager](./task-manager) | Task manager with categories, due dates, filters, search, edit and drag and drop | Browser `localStorage` |
| [Skylog](./skylog) | Live weather app with a 5-day forecast and weather based backgrounds | OpenWeatherMap API |
| [Stockroom](./stockroom) | E-commerce storefront with category filters, a slide-out cart and a simulated checkout | FakeStoreAPI |

## Folder structure

```
Datheon_Full_Stack_Web_Development_Internship/
├── README.md
├── Task 2 Dynamic Task Manager & Productivity Tracker/
│   ├── index.html
│   └── assets/
│       ├── css/styles.css
│       ├── javascript/script.js
│       └── icons/
├── Task 3 Real-Time Weather Forecast & Climate Telemetry App/
│   ├── index.html
│   └── assets/
│       ├── css/styles.css
│       └── javascript/script.js
└── Task 4 E-Commerce Product Catalog & Interactive Shopping Cart/
    ├── index.html
    └── assets/
        ├── css/styles.css
        └── javascript/script.js
```

## How to run

1. Clone the repository.
2. Open the `index.html` of the project you want in your browser (or use the Live Server extension in VS Code).
3. For Skylog, add your own API key first (see below).

## 1. Task Manager

A task manager where you can add, edit, complete and delete tasks. Tasks are saved in the browser, so they stay after a refresh.

**Features**
- Add a task with a title, a category (Work, Personal or Study) and a due date
- Validation: title needs at least 3 characters, category and due date are required, and the due date can't be in the past
- Mark tasks as completed or active
- Edit a task in place with Update and Cancel buttons
- Delete a task
- Filter by All, Active or Completed, with a count on each button
- Search tasks by title
- Drag and drop to reorder tasks
- Header shows today's date and the active and completed counts
- Popup messages for errors and actions

**How it works:** tasks are stored as an array in `localStorage` under the key `tasks`. Every action updates the array, saves it and redraws the list with `updateUI()`. Titles go through `escapeHTML()` before they are shown.

## 2. Skylog (Weather App)

Search any city in the world and see its current weather and a 5-day forecast. The background changes with the weather.

**Features**
- Current temperature, feels like temperature and condition
- Weather icons (sun, moon, cloud, rain, thunder, snow, fog) that change with the condition
- Humidity, wind speed (km/h) and pressure (hPa)
- 5-day forecast cards with the high and low temperature
- Background gradient for sunny, cloudy, rainy, snowy and night weather
- Loading spinner while fetching
- Error messages for an invalid city, no internet, a bad API key and too many requests

**How it works:** each search calls the OpenWeatherMap `/weather` and `/forecast` endpoints together with `Promise.all()` inside an `async` function with `try / catch`. The forecast comes in 3-hour steps, so `getDailyForecast()` groups it by day and picks the daily high and low. The forecast cards are built with `Array.map()`.

**API key setup**
1. Create a free account at [openweathermap.org](https://openweathermap.org/) and copy your key from **My API Keys**. A new key can take an hour or two to activate.
2. Open `skylog/assets/javascript/script.js` and replace the placeholder on the first line:

   ```js
   const API_KEY = 'YOUR_API_KEY';
   ```

The key is visible in frontend code, so it is not safe for a real production app. For a real project the requests should go through a backend.

## 3. Stockroom (E-commerce Store)

A small online store. Products come from FakeStoreAPI and the cart is saved in the browser.

**Features**
- Product cards with image, rating, review count, price and a badge ("Top rated" or "Best seller")
- Category filters: All, Electronics, Jewelry and Clothing
- Search by product title
- Slide-out cart drawer with a count badge on the navbar
- Increase, decrease and remove buttons for each cart item
- Subtotal, 8% tax, shipping and total (shipping is $5.99, free from $100)
- Cart saved in `localStorage`
- Simulated checkout with name and email, then an order confirmation
- Loading placeholders, a no results message and an error state with a Retry button
- Responsive grid (4, 3 or 2 columns depending on screen size)

**How it works:** `fetchProducts()` loads the catalog from `https://fakestoreapi.com/products`. The cart logic is in `addToCart()`, `removeFromCart()`, `updateQuantity()` and `calculateTotal()`, and `updateCartUI()` redraws the drawer and the badge. The tax rate and shipping rules are constants at the top of `script.js`. No real payment happens, the order is only simulated.

## Tech used

- HTML5
- CSS3 (Flexbox, Grid, CSS variables)
- JavaScript (ES6+), `fetch()`, `async / await`, `localStorage`
- OpenWeatherMap API
- FakeStoreAPI

## Notes

- Data in Task Manager and the cart in Stockroom live only in the browser, so clearing site data removes them.
- Drag and drop in Task Manager uses the HTML5 API, which works best with a mouse.
- Skylog and Stockroom need an internet connection.
