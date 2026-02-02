# Personal Finance Dashboard

Personal finance dashboard built with React, TypeScript, Node.js, and Express. This application demonstrates functional requirements, security practices, and cross-platform compatibility.

## Features

### Backend

- **RESTful API** with Express and TypeScript
- **JWT Authentication** with bcrypt password hashing
- **AI Powered Insights** - Spending analysis, and anomaly detection
- **Budget Management** - Category based budgeting with alerts
- **Security Middleware** - Helmet, CORS, rate limiting
- **Comprehensive Testing** - Unit and integration tests with Jest and Supertest

### Frontend

- **React 18** with TypeScript and Vite
- **Modern State Management** - React Query for server state, Context API for auth
- **Responsive Design** - Mobile first approach
- **Real time Filtering** - Transaction filtering, sorting, and search
- **Interactive Visualizations** - Budget progress bars and spending analytics
- **Comprehensive Testing** - Vitest with React Testing Library

## Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd TempOps\ Assessment
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
cd ..
```

### 3. Environment Configuration

**Backend** (`backend/.env`):

```env
PORT=3000
NODE_ENV=development
JWT_SECRET=
JWT_EXPIRES_IN=24h
CORS_ORIGIN=http://localhost:5173
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Frontend** (`frontend/.env`):

```env
VITE_API_URL=http://localhost:3000/api
```

### 4. Run the Application

From the root directory:

```bash
npm run dev
```

## Testing

### Backend Tests

```bash
cd backend
npm test
```

### Frontend Tests

```bash
cd frontend
npm test
```

### Run All Tests

```bash
npm test
```

## API Endpoints

### Authentication

- `POST /api/auth/login` - User login

### Transactions

- `GET /api/transactions` - Get transactions with filtering and sorting
  - Query params: `category`, `type`, `startDate`, `endDate`, `sortBy`, `order`, `limit`

### Insights

- `GET /api/insights` - Get AI generated financial insights and analysis

### Budget

- `GET /api/budget` - Get user budget configuration
- `POST /api/budget` - Update budget settings

## Design Decisions

### Architecture

- **Monorepo Structure**: Organized as a workspace for better dependency management
- **TypeScript Throughout**: Type safety across the entire stack
- **Separation of Concerns**: Clear separation between routes, services, and models

### Security

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Rate Limiting**: Protection against brute force attacks
- **Helmet**: Security headers
- **CORS**: Configured for specific origins
- **Input Validation**: Zod schemas for request validation

### State Management

- **React Query**: Server state with automatic caching and refetching
- **Context API**: Authentication state management
- **Local Storage**: Persistent auth tokens

### Testing Strategy

- **Unit Tests**: Individual component and middleware testing
- **Integration Tests**: End-to-end API testing
- **Component Tests**: React component testing with user interactions

## Technical Questions & Answers

### 1. How would you extend this prototype to handle realtime financial data updates?

To implement real time financial data updates, I would use a **WebSocket based architecture** with the following approach:

**Backend Implementation:**

- Integrate **Socket.IO** in Express
- Create a pub/sub system for transaction events (new transactions, budget updates, insight changes)
- Implement connection management with authentication (JWT in WebSocket handshake)
- Add event emitters in the transaction and budget services to broadcast changes

**Frontend Implementation:**

- Use **React Query's subscription features**
- Implement optimistic updates for immediate UI feedback
- Add connection status indicators and automatic reconnection logic

**Fallback Strategy:**

- Implement **Server Sent Events (SSE)** as a fallback for environments where WebSockets are blocked

**Performance Considerations:**

- Implement **message batching** to reduce network overhead
- Add **client side caching** with invalidation strategies
- Implement **rate limiting** on the WebSocket connection to prevent abuse

### 2. What approach would you take to ensure this application remains responsive when processing large datasets?

To maintain responsiveness with large datasets, I would implement a **multi layered optimization strategy**:

**Backend Optimizations:**

- **Pagination & Cursor based Loading**: Implement cursor based pagination for transactions
- **Database Indexing**: Add indexes on frequently queried fields (date, category, userId)
- **Query Optimization**: Use database query optimization techniques
- **Caching Layer**: Implement Redis for frequently accessed data (insights, aggregations)
- **Background Processing**: Move heavy computations (insights generation) to background jobs using Bull or similar queue systems

**Frontend Optimizations:**

- **Virtual Scrolling**: Implement react-virtualized for transaction lists (only render visible items)
- **Lazy Loading**: Load data in chunks as the user scrolls
- **Code Splitting**: Use React.lazy and Suspense for route based code splitting
- **Memoization**: Use React.memo, useMemo, and useCallback to prevent unnecessary re-renders
- **Debouncing & Throttling**: Debounce search inputs and throttle scroll events

**Data Management:**

- **Incremental Loading**: Load initial view quickly, then progressively load more data
- **Smart Filtering**: Apply filters on the backend before sending data to the client
- **Data Compression**: Use gzip/brotli compression for API responses

**Monitoring & Performance:**

- Add **loading skeletons** for better perceived performance
- Use **React Profiler** to identify bottlenecks
- Implement **error boundaries** to prevent crashes from affecting the entire app

### 3. How would you implement feature flags to safely roll out new AI capabilities to users?

I would implement a **comprehensive feature flag system** with the following architecture:

**Implementation Strategy:**

1. **Feature Flag Storage:**
   - Store flags in a database or configuration service
   - Support for real-time updates without deployment

2. **Gradual Rollout Process:**
   - **Phase 1 (0-5%)**: Internal team and beta testers
   - **Phase 2 (5-25%)**: Early adopters segment
   - **Phase 3 (25-50%)**: Expanded rollout with monitoring
   - **Phase 4 (50-100%)**: Full rollout
   - Each phase includes monitoring period before proceeding

3. **User Segmentation:**
   - Geographic segmentation for regional rollouts
   - A/B testing groups for controlled experiments

4. **Monitoring & Rollback:**
   - Track feature flag usage metrics
   - Monitor error rates and performance metrics per flag
   - Set up alerts for anomalies when new features are enabled
   - Log feature flag evaluations for debugging

5. **Safety Mechanisms:**
   - **Circuit breaker pattern** for AI services
   - Fallback to previous version if errors exceed threshold
   - Gradual rollout with automatic pause on errors
   - User feedback collection for flagged features

### 4. Describe your strategy for ensuring this application works consistently across web, iOS, and Android.

To ensure **cross-platform consistency**, I would implement a **progressive enhancement strategy** with shared business logic:

**Architecture Approach:**

1. **Shared API Layer:**
   - Single backend API serving all platforms
   - Platform agnostic data formats (JSON)
   - Consistent authentication flow across platforms

2. **Web Platform:**
   - Responsive design with mobile first approach
   - Touch optimized interactions
   - Install prompts for "add to home screen"

**Consistency Mechanisms:**

1. **Design System:**
   - Shared design tokens (colors, spacing, typography)
   - Platform specific component implementations
   - Consistent user experience patterns
   - Shared Figma designs for all platforms

2. **Testing Strategy:**
   - **Shared test suites** for business logic
   - Platform specific UI tests
   - Cross browser testing (BrowserStack)
   - Device testing (iOS and Android simulators/devices)
   - Visual regression testing

3. **State Management:**
   - Use React Query on all platforms
   - Shared cache configuration
   - Consistent error handling

4. **Performance:**
   - Code splitting and lazy loading
   - Bundle size monitoring

## Future Enhancements

- Real-time data synchronization with WebSockets
- Data visualization with charts (Chart.js)
- Export functionality (PDF, CSV)
- Multi currency support
- Bill reminders and notifications
- Dark/light theme toggle
