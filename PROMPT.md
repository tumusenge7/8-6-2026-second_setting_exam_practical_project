# Dab Eterprise Ltd - Sales & Records Management System (SRMS)

## Company Background

**Dab Eterprise Ltd** is a company specializing in selling building tools and construction materials, located in Kigali City. The company manages employee records and keeps track of purchase and sales records using a manual system in its daily operations. However, the current system is outdated, slow, and not flexible enough to support the growing business needs.

## Objective

Design and develop a web-based **Sales & Records Management System (SRMS)** to replace the manual system. The system must handle employee (user) records, items inventory, sales transactions with multiple line items, and generate daily sales reports.

## Database Requirements

**Database Name:** `SRMS`

### Entities

#### Users
| Column | Type | Constraints |
|--------|------|-------------|
| UserName | VARCHAR(100) | **PRIMARY KEY** |
| Password | VARCHAR(255) | NOT NULL |

#### Items
| Column | Type | Constraints |
|--------|------|-------------|
| ItemName | VARCHAR(100) | **PRIMARY KEY** |
| Specification | TEXT | |
| UnitMeasure | VARCHAR(50) | |
| Quantity | INT | NOT NULL, DEFAULT 0 |
| UnitPrice | DECIMAL(10,2) | NOT NULL, DEFAULT 0.00 |

#### Sales
| Column | Type | Constraints |
|--------|------|-------------|
| SaleID | INT | **PRIMARY KEY**, AUTO_INCREMENT |
| SaleDate | DATE | NOT NULL |
| CustomerName | VARCHAR(200) | NOT NULL |
| TotalPrice | DECIMAL(10,2) | NOT NULL, DEFAULT 0.00 |

#### SalesDetail
| Column | Type | Constraints |
|--------|------|-------------|
| SaleDetailID | INT | **PRIMARY KEY**, AUTO_INCREMENT |
| SaleID | INT | NOT NULL, **FOREIGN KEY → Sales(SaleID) ON DELETE CASCADE** |
| ItemName | VARCHAR(100) | NOT NULL, **FOREIGN KEY → Items(ItemName)** |
| QuantitySold | INT | NOT NULL |
| SubTotalPrice | DECIMAL(10,2) | NOT NULL, DEFAULT 0.00 |

### Entity Relationships
- A single **Sale** may include multiple **SalesDetail** records (one-to-many)
- An **Item** may appear in many **SalesDetail** records (one-to-many)

## Functional Requirements

### 1. User Authentication (Session-Based)
- Users must log in with UserName and Password
- Passwords must be securely hashed (bcrypt)
- Session management using `express-session`
- Unauthenticated users cannot access any system features

### 2. Items Management
- Add new items with name, specification, unit of measure, stock quantity, and unit price
- View all items in a tabular list
- Update item details
- Delete items
- Validate that item names are unique

### 3. Sales Management
- Create a new sale with:
  - Sale date
  - Customer name
  - One or more sale detail lines (item, quantity sold)
- Each sale detail line calculates `SubTotalPrice = QuantitySold × UnitPrice`
- The sale's `TotalPrice` is the sum of all detail sub-totals
- Stock quantities must be validated before sale completion
- Stock is automatically deducted when a sale is created
- View sales history with details

### 4. Daily Sales Report
- Select a specific date and generate a report
- Display all items sold on that date including:
  - ItemName, Specification, UnitMeasure, UnitPrice
  - QuantitySold, SubTotalPrice, SaleDate
- Show **Grand Total** for all sales on that date
- Export report to PDF format (generated server-side with pdfkit)

## Technical Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js with Express |
| Frontend | React (Create React App) |
| Database | MySQL |
| Authentication | express-session + bcryptjs |
| HTTP Client | Axios |

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login (creates session) |
| POST | `/api/auth/logout` | Logout (destroys session) |
| GET | `/api/auth/me` | Get current logged-in user |

### Items (requires authentication)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/items` | List all items |
| POST | `/api/items` | Create new item |
| PUT | `/api/items/:ItemName` | Update item |
| DELETE | `/api/items/:ItemName` | Delete item |

### Sales (requires authentication)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sales` | Create sale (with details) |
| GET | `/api/sales` | List all sales |
| GET | `/api/sales/:id` | Get single sale with details |

### Reports (requires authentication)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Daily sales report with items |
| GET | `/api/reports/daily-pdf?date=YYYY-MM-DD` | Download daily report as PDF |
| GET | `/api/reports/daily-summary?date=YYYY-MM-DD` | Daily sales summary |

## Validations

### Field Type Validation
- **Text-only fields** (UserName, CustomerName): Must contain only letters (A-Z, a-z). Numbers and special characters are rejected.
- **Numeric fields** (Quantity, UnitPrice, QuantitySold): Must contain only digits (and decimal point for UnitPrice). Letters are rejected.
- **Min/Max**: Quantity and QuantitySold must be whole numbers ≥ 0. UnitPrice must be a number ≥ 0.
- **Length**: UserName and CustomerName must be at least 3 characters.

### Business Validation
- **Backend**: All inputs validated before processing
- **Frontend**: Inputs filtered on keystroke (non-matching characters are stripped immediately), plus form-level validation before submit
- **Stock**: Cannot sell more items than available in inventory
- **Unique constraints**: Username and ItemName must be unique
- **Duplicate items**: Prevent duplicate item names at database level

## Sample Data (Seed)

The system should include a seed script that populates:
- Admin user: `admin` / `123`
- At least 8 building/construction items with realistic data
- 2 sample sales with multiple detail lines on different dates
