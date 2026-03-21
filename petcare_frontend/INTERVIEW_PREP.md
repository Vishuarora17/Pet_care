# JavaScript + React Interview Prep

This is a fast prep guide built from your `PetCare` project so you can explain real code from your app in the interview.

## 1. What This Project Is

This is a React frontend for a pet care platform with:

- authentication
- role-based access for `OWNER`, `DOCTOR`, and `ADMIN`
- protected routes
- pet management
- appointment booking/history
- marketplace and cart flows
- theme switching
- API communication using Axios

Good one-line summary:

> "I built a React single-page application for a pet care platform. It uses React Router for navigation, Context API for authentication and theme state, Axios for backend communication, and protected routes to control access by user role."

## 2. JavaScript Basics Using Your Project

### Variables

You mainly use `const` and `let`.

```js
const [email, setEmail] = useState("");
const navigate = useNavigate();
```

- `const` means the variable reference should not be reassigned.
- In React, we often use `const` even for state variables because the state changes through setter functions like `setEmail`.

### Objects

You use objects to group related data.

Example from `Register.jsx`:

```js
const [clinicAddress, setClinicAddress] = useState({
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
});
```

Why this is good:

- related form fields stay together
- easier to send structured data
- cleaner than many separate variables

### Arrays

You use arrays to render repeated UI.

Example from `Dashboard.jsx`:

```js
const actions = [
  { to: "/pets", label: "My Pets", desc: "Review profiles, prescriptions, and care history." },
  { to: "/book-appointment", label: "Book Visit", desc: "Schedule a new online or in-person appointment." },
];
```

Then you render with `.map()`:

```js
{actions.map((action) => (
  <Link key={action.to} to={action.to}>
    {action.label}
  </Link>
))}
```

Interview line:

> "I use arrays plus `map()` to render reusable UI from data instead of hardcoding repeated elements."

### Functions

JavaScript functions are used everywhere in your project.

Example:

```js
const submit = async (e) => {
  e.preventDefault();
  // login logic
};
```

- this is an arrow function
- `async` means it can use `await`
- `e.preventDefault()` stops the browser from refreshing on form submit

### Conditionals

You use `if`, ternary operators, and conditional rendering.

Example from `Login.jsx`:

```js
if (data.role === "ADMIN") {
  navigate("/admin");
} else if (data.role === "DOCTOR") {
  navigate("/doctor-dashboard");
} else if (data.role === "OWNER") {
  navigate("/dashboard");
}
```

This is role-based navigation after login.

### Spread Operator

Very important in React when updating objects.

Example from `AddPet.jsx`:

```js
onChange={(e) => setPet({ ...pet, name: e.target.value })}
```

Meaning:

- copy old object with `...pet`
- replace only `name`
- keep the other fields unchanged

Interview line:

> "I use the spread operator to update one field in an object without mutating existing state."

### Optional Chaining

Example:

```js
err.response?.status
user?.name
```

Why useful:

- avoids crashes if a nested value is missing
- safer for API responses and user data

## 3. What React Is

React is a JavaScript library for building user interfaces using components.

In your project:

- each page is a component like `Login`, `Register`, `Dashboard`
- each reusable UI part is a component like `Navbar`, `ProtectedRoute`, `ProductCard`
- React updates the UI automatically when state changes

Simple interview answer:

> "React lets me build the UI as reusable components. Each component manages its own state and React re-renders when the state changes."

## 4. Core React Concepts In Your App

### Components

A component is a function that returns JSX.

Example:

```jsx
const Login = () => {
  return <main>...</main>;
};
```

### JSX

JSX looks like HTML but is written inside JavaScript.

Example:

```jsx
<button type="submit" className="btn btn-primary">
  Sign in
</button>
```

Important interview note:

- `className` is used instead of `class`
- JSX must return one parent element
- JavaScript expressions go inside `{ }`

### Props

Props are values passed from parent to child.

Example from `ProtectedRoute.jsx`:

```jsx
<ProtectedRoute allowedRoles={["OWNER"]}>
  <Dashboard />
</ProtectedRoute>
```

Here:

- `allowedRoles` is a prop
- `children` is also a prop

### State with `useState`

You use `useState` to store changing data.

Example from `Login.jsx`:

```js
const [email, setEmail] = useState("");
const [loading, setLoading] = useState(false);
```

Meaning:

- `email` stores the current email value
- `setEmail` updates it
- `loading` helps show loading UI during API calls

### Side Effects with `useEffect`

You use `useEffect` when something should happen after render, such as fetching data.

Example from `MarketPlace.jsx`:

```js
useEffect(() => {
  const fetchProducts = async () => {
    const res = await api.get("/products");
    setProducts(res.data);
  };

  fetchProducts();
}, []);
```

Why `[]` matters:

- empty dependency array means run once when the component mounts

Interview line:

> "I use `useEffect` for side effects like API calls or restoring data when a component loads."

### Context API

You use Context to avoid passing props through many levels.

Your project has:

- `AuthContext`
- `ThemeContext`

Example use:

```js
const { user, logout } = useAuth();
const { theme, toggleTheme } = useTheme();
```

Why this is useful:

- authentication is needed in many components
- theme is also shared across the app
- context avoids prop drilling

Strong interview answer:

> "I used Context API for global state that many components need, especially auth state and theme state."

## 5. How Your App Is Structured

### Entry Point

`src/main.jsx`

This is where React attaches the app to the DOM:

```jsx
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

What to say:

- `createRoot` starts the React app
- `StrictMode` helps catch issues during development

### Main App

`src/App.jsx`

This file sets up:

- `ErrorBoundary`
- `ThemeProvider`
- `AuthProvider`
- `BrowserRouter`
- application routes

That means:

- errors can be caught at a high level
- theme is available across the app
- auth is available across the app
- routing is enabled for page navigation

### Routing

Example:

```jsx
<Route path="/dashboard" element={<ProtectedRoute allowedRoles={["OWNER"]}><Dashboard /></ProtectedRoute>} />
```

What this means:

- if user goes to `/dashboard`
- `ProtectedRoute` checks if they are logged in
- it also checks whether role is allowed
- only then `Dashboard` is shown

## 6. Authentication Flow In Your Project

### AuthContext

`src/context/AuthContext.jsx`

This is one of your best interview examples.

It handles:

- restoring login from `localStorage`
- login
- registration
- logout
- exposing auth state globally

### Restore Session

```js
useEffect(() => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const name = localStorage.getItem("userName");

  if (token && role) {
    setUser({ token, role, name });
  }

  setLoading(false);
}, []);
```

What to say:

> "On refresh, I restore the auth state from localStorage so the user stays logged in."

### Login

```js
const { data } = await api.post("/auth/login", { email, password });
```

Then you:

- save token and role to `localStorage`
- update `user` state
- navigate based on role

### Protected Routes

`src/components/ProtectedRoute.jsx`

Logic:

- if auth is still loading, return nothing
- if no user, redirect to `/login`
- if role is not allowed, redirect to `/login`
- otherwise render the page

Good interview answer:

> "I created a reusable `ProtectedRoute` component so access control is centralized instead of repeating checks on every page."

## 7. API Calls In Your Project

### Axios Instance

`src/api/axiosConfig.js`

You created a reusable Axios instance:

```js
const api = axios.create({
  baseURL: apiBaseUrl,
});
```

Why this is good:

- one place to configure backend URL
- easier to reuse across pages
- cleaner than repeating full URLs

### Request Interceptor

```js
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

What this does:

- before every request, attach JWT token
- authenticated pages automatically send authorization header

Interview line:

> "I used an Axios interceptor so I only had to implement token attachment once."

### Environment Configuration

`src/api/urlHelpers.js`

This file uses:

```js
import.meta.env.VITE_API_BASE_URL
```

What to say:

> "I used Vite environment variables so API URLs can change between development and deployment without changing the code."

## 8. Forms In Your Project

You have very good form examples:

- `Login.jsx`
- `Register.jsx`
- `AddPet.jsx`

### Controlled Components

Example:

```jsx
<input
  value={email}
  onChange={(e) => setEmail(e.target.value)}
/>
```

Why this matters:

- React state is the source of truth
- easy validation
- easy submission handling

### Form Submission Pattern

Common pattern in your code:

```js
const submit = async (e) => {
  e.preventDefault();
  setError("");
  setLoading(true);

  try {
    await apiCall();
  } catch (err) {
    setError("Something went wrong");
  } finally {
    setLoading(false);
  }
};
```

This is an excellent interview pattern because it shows:

- event handling
- validation
- async API handling
- loading state
- error state

## 9. List Rendering In Your Project

You render lists in multiple places.

### Dashboard actions

```jsx
{actions.map((action) => (
  <Link key={action.to} to={action.to}>
    {action.label}
  </Link>
))}
```

### Marketplace products

```jsx
{products.map((p) => (
  <div key={p.id} className="product-card">
    <div>{p.name}</div>
  </div>
))}
```

Important concept:

- each rendered list item should have a unique `key`
- React uses keys to update lists efficiently

## 10. Routing Hooks In Your Project

### `useNavigate`

Used for programmatic navigation.

Example from `Login.jsx`:

```js
const navigate = useNavigate();
navigate("/dashboard");
```

### `useParams`

Used to read dynamic route parameters.

Example from `ProductDetails.jsx`:

```js
const { id } = useParams();
```

This gets the product id from route `/product/:id`.

Interview line:

> "I used React Router hooks like `useNavigate` for redirects and `useParams` for dynamic route values."

## 11. Theme Switching In Your Project

`src/context/ThemeContext.jsx`

You store theme globally and persist it:

```js
const [theme, setTheme] = useState(getInitialTheme);
```

Then:

```js
document.documentElement.setAttribute("data-theme", theme);
localStorage.setItem(STORAGE_KEY, theme);
```

What this shows:

- global UI state
- persistence
- browser API usage
- side effects with `useEffect`

This is a nice example if they ask about user experience improvements.

## 12. File Upload Example

One impressive part of your app is doctor registration with certificate upload.

In `AuthContext.jsx`:

```js
const formData = new FormData();
formData.append("name", name);
formData.append("certificate", certificate);
```

Then:

```js
await api.post("/auth/register/doctor", formData, {
  headers: {
    "Content-Type": "multipart/form-data"
  }
});
```

What to say:

> "For doctor registration I used `FormData` because the request included both text fields and a file upload."

## 13. Error Handling In Your App

You use several levels of error handling:

- `try/catch` around API calls
- page-level `error` state
- loading state
- top-level `ErrorBoundary` in `App.jsx`

Example interview answer:

> "I handle expected errors at the component level with loading and error states, and unexpected UI errors with an error boundary."

## 14. Common Interview Questions With Your Answers

### Tell me about your project

Answer:

> "I built a React frontend for a pet care system. It supports different user roles like pet owners, doctors, and admins. I implemented authentication with Context API, route protection using React Router, API communication with Axios, persistent login using localStorage, and marketplace and pet-management features."

### Why did you use Context API?

Answer:

> "I used Context API for auth and theme because many components needed access to the same data. It avoided prop drilling and kept the code cleaner."

### How do you protect routes?

Answer:

> "I created a reusable `ProtectedRoute` component. It checks whether the user is logged in and whether their role is included in `allowedRoles`. If not, it redirects to login."

### How do you handle API authentication?

Answer:

> "I created a shared Axios instance and added a request interceptor that reads the token from localStorage and attaches it as a Bearer token in the Authorization header."

### How do you manage form state?

Answer:

> "I use controlled components with `useState`. Each input updates state through `onChange`, and on submit I validate, call the API, and manage loading and error states."

### What is `useEffect`?

Answer:

> "`useEffect` is used for side effects such as fetching data, reading from localStorage, or updating the DOM. In my app I use it to restore auth state and load marketplace products when the page mounts."

### What is the difference between props and state?

Answer:

> "Props are data passed into a component from a parent. State is data managed inside the component that can change over time and trigger re-renders."

### Why use keys in `.map()`?

Answer:

> "Keys help React identify which list items changed, were added, or were removed, so updates are more efficient and predictable."

## 15. Simple Weaknesses You Can Admit Safely

If they ask what you would improve, say something like:

- "I would add proper test coverage because this project currently has no frontend tests."
- "I would improve loading and error UX in some pages to make the experience more consistent."
- "I would extract some repeated API and UI patterns into more reusable utilities/components."

These are honest and sound mature.

## 16. Quick Revision: Hooks In Your Project

- `useState`: stores form data, loading, errors, products, user info
- `useEffect`: restores session, fetches products, syncs theme with DOM/localStorage
- `useContext`: accesses auth and theme globally
- `useNavigate`: redirects after login/logout/actions
- `useParams`: reads dynamic route ids like product or pet id

## 17. Quick Revision: React Flow In Your Own Words

Memorize this:

> "In React, I build UI with components. Each component can hold state using hooks like `useState`. When the state changes, React re-renders the component. I use `useEffect` for side effects like fetching data, Context API for shared state like authentication, and React Router for page navigation."

## 18. 10 Fast Interview Questions To Practice Tonight

1. What is React and why did you use it?
2. What is JSX?
3. What is the difference between props and state?
4. What does `useState` do?
5. What does `useEffect` do?
6. How does routing work in your app?
7. How does your app handle login and logout?
8. Why did you use Context API?
9. How do you call the backend API?
10. How do you render lists and why do keys matter?

## 19. 60-Second Project Explanation

Use this if they say "Explain your project."

> "This project is a React-based frontend for a pet care platform. It supports pet owners, doctors, and admins through role-based routing. I used React Router for navigation, Context API for authentication and theme management, and Axios for backend integration. The app includes login and registration, protected pages, pet management, appointments, prescriptions, and a marketplace. I also handled persistent login with localStorage and token-based API authentication through Axios interceptors."

## 20. Final Advice For Tomorrow

- explain slowly and confidently
- if you forget theory, fall back to your project example
- keep saying "In my project..."
- interviewers usually care more about clear thinking than perfect definitions

Best strategy:

1. define the concept simply
2. connect it to your project
3. mention one code example

Example:

> "`useEffect` is used for side effects. In my project, I used it in the marketplace page to fetch products when the component loads."
