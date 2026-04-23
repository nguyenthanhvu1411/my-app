# PLAN: .NET WMS Backend Integration

## Context & Objectives
- **Goal**: Connect the existing React dashboard to a pre-existing .NET WMS backend.
- **Constraints**: ZERO changes to the backend. We must adapt the frontend to consume the exposed API endpoints. Replace `mockData.js` completely.

## Socratic Questions (Pending User Answer before Phase 2)
1. **Base URL**: What is the base URL and port of the .NET API (e.g. `http://localhost:5000/api`)?
2. **Authentication**: Does the API require a Bearer JWT Token? If yes, should we implement a Login page, or just hardcode a token for testing?
3. **Data Mapping**: Do the backend JSON responses exactly match our frontend model shapes (`productName`, `sku`, `categoryName`, etc.) or will we need data adapters/mappers?

## Phase 1: Foundation (API Layer)
1. **Setup Axios & Environment**:
   - Create `.env.local` for `VITE_API_BASE_URL`.
   - Create `src/api/axiosClient.js` with global interceptors (for Auth and Error handling).
2. **Create API Services**:
   - `src/api/productApi.js`
   - `src/api/inventoryApi.js`
   - `src/api/poApi.js` (Purchase Orders)
   - `src/api/soApi.js` (Sales Orders)
   - `src/api/warehouseApi.js`

## Phase 2: Core Implementation (React Query / Fetching)
1. Use `react-query` or standard custom hooks (e.g., `useFetch`) to fetch data.
2. Replace mock data imports across all pages (`DashboardPage`, `ProductsPage`, etc.).
3. Map UI Tables and StatCards to use real data states (`isLoading`, `error`, `data`).

## Phase 3: Polish & Verification
1. Handle loading states with skeletons or spinners.
2. Implement robust error handling (Toasts) using `react-hot-toast`.
3. Check UI stability when dealing with empty data arrays or server delays.
4. Run standard test and security verification scripts.
