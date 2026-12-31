\# ScopeGuard



\*\*A MERN-based Project Scope and Change Request Management System\*\*



ScopeGuard helps software development agencies evaluate additional client requirements before they affect project budgets and profitability.



\## Problem Statement



Clients often request additional features after software development has started. Accepting these changes without evaluating their impact can increase project costs and reduce agency profits.



ScopeGuard provides a structured way to evaluate and record these changes.



\## Key Features



\- \*\*Project Management:\*\* Create and view projects with budget, estimated cost, client details, deadline and status.

\- \*\*Change Request Management:\*\* Create and review additional feature requests.

\- \*\*Financial Impact Analysis:\*\* Evaluate three decision options:

&#x20; - \*\*Option A – Keep Deadline:\*\* Charge the client extra for additional work.

&#x20; - \*\*Option B – Keep Budget:\*\* Absorb the additional agency cost.

&#x20; - \*\*Option C – Feature Swap:\*\* Replace an eligible lower-priority feature.

\- \*\*Feature Swap Validation:\*\* Check replacement feature priority, hours, status and dependencies.

\- \*\*Approval Workflow:\*\* Approve or reject requests and save the selected option.

\- \*\*Saved Request History:\*\* View previously submitted requests.

\- \*\*Dashboard Summary:\*\* Track approved decisions, additional charges, absorbed costs and feature swaps.



\## Technology Stack



\- Frontend: React 19, Vite

\- Backend: Node.js, Express 5

\- Database: MongoDB

\- ODM: Mongoose

\- API: REST API

\- Tools: Git, GitHub, VS Code, CodeZero



\## Project Structure



```text

ScopeGuard/

├── client/

│   ├── src/

│   │   ├── App.jsx

│   │   ├── App.css

│   │   ├── ChangeRequests.jsx

│   │   └── index.css

│   └── package.json

├── server/

│   ├── config/

│   ├── controllers/

│   ├── models/

│   ├── routes/

│   ├── server.js

│   └── package.json

└── README.md

```



\## Installation and Setup



\### Prerequisites



\- Node.js and npm

\- MongoDB or MongoDB Atlas

\- Git



\### 1. Clone the Repository



```bash

git clone https://github.com/geeta-t25/ScopeGuard.git

cd ScopeGuard

```



\### 2. Backend Setup



```bash

cd server

npm install

```



Create a `.env` file inside the server folder:



```env

PORT=5000

MONGO\_URI=your\_mongodb\_connection\_string

```



Start the backend:



```bash

npm run dev

```



Backend URL: `http://localhost:5000`



Health check: `http://localhost:5000/api/health`



\### 3. Frontend Setup



Open another terminal in the project folder:



```bash

cd client

npm install

npm run dev

```



Open `http://localhost:5173` in your browser.



\## API Endpoints



| Method | Endpoint | Purpose |

|---|---|---|

| GET | `/api/projects` | Retrieve projects |

| POST | `/api/projects` | Create a project |

| GET | `/api/change-requests` | Retrieve change requests |

| POST | `/api/change-requests` | Create a change request |

| PATCH | `/api/change-requests/:id/status` | Approve or reject a request |



\## Example Financial Scenario



Consider a project with:



\- Contract budget: ₹6,00,000

\- Estimated project cost: ₹4,20,000

\- Client billing rate: ₹1,500/hour

\- Agency hourly cost: ₹1,000/hour

\- Additional feature effort: 40 hours



| Option | Financial Impact |

|---|---|

| A | ₹60,000 additional client charge and ₹40,000 additional cost |

| B | No additional charge; agency absorbs ₹40,000 cost |

| C | Replace an eligible feature to preserve budget and planned effort |



These figures are illustrative.



\## Testing and Verification



The following workflows have been manually verified:



\- MongoDB connection

\- Project creation and retrieval

\- Change request creation and retrieval

\- A/B/C financial calculations

\- Feature swap eligibility checks

\- Approval and rejection

\- Saved decision retrieval

\- Dashboard summary

\- Frontend production build using `npm run build`



A dedicated automated test suite has not yet been added.



\## Current Limitations



\- Authentication and role-based authorization are not implemented.

\- CORS currently allows broad access and should be restricted before production deployment.

\- Option B does not automatically calculate a revised deadline.

\- Automated backend tests are not yet implemented.



\## AI Development Tool Usage



### Activity 1 – Change Request Workflow Code Review

**Tool:** CodeZero AI IDE by Frigga Labs

**Task:** Reviewed the existing ScopeGuard change request workflow, including financial calculations, feature swap validation, approval/rejection logic, API validation and frontend-backend consistency.

**How it helped:** CodeZero identified potential concurrency issues in approval/rejection, validation error handling improvements, strict input validation requirements, and areas requiring clarification in the Option C business logic.

**Independent verification:** The existing A/B financial calculations were compared against the project's billing rate, agency hourly cost and estimated hours. Further validation of the reported backend issues is part of the development process.

**Outcome:** A prioritized list of improvements was identified. No project files were modified during this review.


\## GitHub Repository



https://github.com/geeta-t25/ScopeGuard



\## Author



\*\*Geeta Telang\*\*



Final-Year B.E. – Artificial Intelligence and Data Science



