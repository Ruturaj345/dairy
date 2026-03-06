# Entity Relationship Diagram (ERD) for My Dairy API

## Database Schema Overview

This document provides a comprehensive Entity Relationship Diagram for the My Dairy API database system, showing all tables, their attributes, and relationships.

## Tables and Relationships

### 1. **user** Table
**Primary Key:** `id` (UUID)
**Description:** Core user management table storing user personal information

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, NOT NULL, AUTO | Unique user identifier |
| first_name | STRING | NOT NULL | User's first name |
| middle_name | STRING | NULL | User's middle name |
| last_name | STRING | NOT NULL | User's last name |
| phone | STRING | NOT NULL | User's phone number |
| email | STRING | NOT NULL, UNIQUE | User's email address |
| password | STRING | NOT NULL | Encrypted password |
| gender | ENUM | NOT NULL, DEFAULT 'male' | Gender (male/female/other) |
| birth_date | STRING | NOT NULL | Date of birth |
| address | STRING | NOT NULL | User's address |
| status | ENUM | NOT NULL, DEFAULT 'active' | Account status (active/inactive) |
| created_at | DATE | NOT NULL, DEFAULT NOW | Record creation timestamp |
| updated_at | DATE | NOT NULL, DEFAULT NOW | Record update timestamp |

### 2. **role** Table
**Primary Key:** `id` (UUID)
**Description:** Defines user roles and permissions

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, NOT NULL, AUTO | Unique role identifier |
| role_name | ENUM | NOT NULL | Role type (admin/superAdmin/user/client) |
| created_at | DATE | NOT NULL, DEFAULT NOW | Record creation timestamp |
| updated_at | DATE | NOT NULL, DEFAULT NOW | Record update timestamp |

### 3. **client** Table
**Primary Key:** `id` (UUID)
**Description:** Client/dairy company information

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, NOT NULL, AUTO | Unique client identifier |
| client_name | STRING | NOT NULL | Client company name |
| email | STRING | NOT NULL, UNIQUE | Client email address |
| phone | STRING | NOT NULL | Client phone number |
| logo | STRING | NULL | Client logo URL/path |
| address | STRING | NOT NULL | Client address |
| status | ENUM | NOT NULL, DEFAULT 'active' | Client status (active/inactive) |
| is_deleted | BOOLEAN | DEFAULT false | Soft delete flag |
| created_at | DATE | NOT NULL, DEFAULT NOW | Record creation timestamp |
| updated_at | DATE | NOT NULL, DEFAULT NOW | Record update timestamp |

### 4. **shift** Table
**Primary Key:** `id` (UUID)
**Description:** Defines milk collection shift timings

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, NOT NULL, AUTO | Unique shift identifier |
| shift_name | ENUM | NOT NULL | Shift type (Morning/Evening) |
| start_time | TIME | NOT NULL | Shift start time |
| end_time | TIME | NOT NULL | Shift end time |
| created_at | DATE | NOT NULL, DEFAULT NOW | Record creation timestamp |
| updated_at | DATE | NOT NULL, DEFAULT NOW | Record update timestamp |

### 5. **farmer_details** Table
**Primary Key:** `id` (UUID)
**Description:** Farmer information and details

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, NOT NULL, AUTO | Unique farmer identifier |
| farmer_code | INTEGER | NOT NULL, UNIQUE | Farmer's unique code |
| firstname | STRING | NOT NULL, UNIQUE | Farmer's first name |
| lastname | STRING | NOT NULL, UNIQUE | Farmer's last name |
| full_name | STRING | NOT NULL, UNIQUE | Farmer's full name |
| phone_no | STRING | NOT NULL, UNIQUE | Farmer's phone number |
| milk_type | ENUM | NOT NULL | Milk type (cow/buffalo) |
| aadhar_number | STRING | NOT NULL, UNIQUE | Aadhar card number |
| farmer_id | STRING | NOT NULL, UNIQUE | Government farmer ID |
| status | ENUM | NOT NULL, DEFAULT 'active' | Farmer status (active/inactive) |
| created_at | DATE | NOT NULL, DEFAULT NOW | Record creation timestamp |
| updated_at | DATE | NOT NULL, DEFAULT NOW | Record update timestamp |
| created_by | STRING | NULL | Creator user ID |
| updated_by | STRING | NULL | Updater user ID |

### 6. **farmer_bank_details** Table
**Primary Key:** `id` (UUID)
**Description:** Farmer banking information

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, NOT NULL, AUTO | Unique bank detail identifier |
| farmer_id | STRING | NOT NULL, UNIQUE | Reference to farmer |
| farmer_code | INTEGER | NOT NULL, UNIQUE | Farmer's unique code |
| branch | STRING | NOT NULL | Bank branch name |
| account_number | STRING | NOT NULL, UNIQUE | Bank account number |
| bank_name | STRING | NOT NULL | Bank name |
| ifsc_code | STRING | NOT NULL, UNIQUE | IFSC code |
| created_at | DATE | NOT NULL, DEFAULT NOW | Record creation timestamp |
| updated_at | DATE | NOT NULL, DEFAULT NOW | Record update timestamp |
| created_by | STRING | NULL | Creator user ID |
| updated_by | STRING | NULL | Updater user ID |

### 7. **collection** Table
**Primary Key:** `collection_id` (UUID)
**Description:** Daily milk collection records

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| collection_id | UUID | PK, NOT NULL, AUTO | Unique collection identifier |
| date | DATEONLY | NOT NULL | Collection date |
| code | INTEGER | NOT NULL | Farmer code |
| name | STRING | NOT NULL | Farmer name |
| shift | ENUM | NOT NULL | Shift (morning/evening) |
| milk | ENUM | NOT NULL | Milk type (cow/buffalo) |
| liter | DOUBLE | NOT NULL | Milk quantity in liters |
| fat | DOUBLE | NOT NULL | Fat percentage |
| snf | DOUBLE | NOT NULL | SNF percentage |
| clr | DOUBLE | NOT NULL | CLR value |
| rate | DOUBLE | NOT NULL | Rate per liter |
| amount | DOUBLE | NOT NULL | Total amount |
| created_by | UUID | NOT NULL | Creator user ID |
| updated_by | UUID | NOT NULL | Updater user ID |
| created_at | DATE | NOT NULL, DEFAULT NOW | Record creation timestamp |
| updated_at | DATE | NOT NULL, DEFAULT NOW | Record update timestamp |

**Unique Index:** `[code, name, shift, date]`

### 8. **user_mapping** Table
**Primary Key:** `id` (UUID)
**Description:** Junction table linking users to clients with roles and shifts

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, NOT NULL, AUTO | Unique mapping identifier |
| user_id | UUID | NOT NULL, FK | Reference to user table |
| client_id | UUID | NOT NULL, FK | Reference to client table |
| role_id | UUID | NOT NULL | Reference to role table |
| shift_id | UUID | NOT NULL | Reference to shift table |
| joining_date | STRING | NOT NULL | User joining date |
| ending_date | STRING | NULL | User ending date |
| status | ENUM | NOT NULL, DEFAULT 'active' | Mapping status (active/inactive) |
| is_deleted | BOOLEAN | DEFAULT true, NOT NULL | Soft delete flag |
| created_at | DATE | NOT NULL, DEFAULT NOW | Record creation timestamp |
| updated_at | DATE | NOT NULL, DEFAULT NOW | Record update timestamp |

## Entity Relationships

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│      user       │    │   user_mapping   │    │     client      │
├─────────────────┤    ├──────────────────┤    ├─────────────────┤
│ id (PK)         │◄───┤ user_id (FK)     │    │ id (PK)         │
│ first_name      │    │ client_id (FK)   ├───►│ client_name     │
│ last_name       │    │ role_id (FK)     │    │ email           │
│ email           │    │ shift_id (FK)    │    │ phone           │
│ phone           │    │ joining_date     │    │ address         │
│ status          │    │ status           │    │ status          │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                │
                                │
                                ▼
                    ┌──────────────────┐    ┌─────────────────┐
                    │      role        │    │     shift       │
                    ├──────────────────┤    ├─────────────────┤
                    │ id (PK)          │    │ id (PK)         │
                    │ role_name        │    │ shift_name      │
                    │ created_at       │    │ start_time      │
                    └──────────────────┘    │ end_time        │
                                            └─────────────────┘

┌─────────────────┐    ┌──────────────────────┐    ┌─────────────────────┐
│ farmer_details  │    │ farmer_bank_details  │    │     collection      │
├─────────────────┤    ├──────────────────────┤    ├─────────────────────┤
│ id (PK)         │    │ id (PK)              │    │ collection_id (PK)  │
│ farmer_code     │◄───┤ farmer_code (FK)     │    │ date               │
│ firstname       │    │ farmer_id (FK)       │    │ code               │
│ lastname        │    │ branch               │    │ name               │
│ phone_no        │    │ account_number       │    │ shift              │
│ milk_type       │    │ bank_name            │    │ milk               │
│ aadhar_number   │    │ ifsc_code            │    │ liter              │
│ farmer_id       │    └──────────────────────┘    │ fat                │
│ status          │                                │ snf                │
└─────────────────┘                                │ clr                │
                                                   │ rate               │
                                                   │ amount             │
                                                   └─────────────────────┘
```

## Relationship Details

### One-to-Many Relationships:
1. **User → UserMapping**: One user can have multiple mappings to different clients
2. **Client → UserMapping**: One client can have multiple user mappings
3. **Role → UserMapping**: One role can be assigned to multiple users
4. **Shift → UserMapping**: One shift can be assigned to multiple users
5. **FarmerDetails → FarmerBankDetails**: One farmer can have one bank account
6. **FarmerDetails → Collection**: One farmer can have multiple collection records

### Foreign Key Constraints:
- `user_mapping.user_id` → `user.id`
- `user_mapping.client_id` → `client.id`
- `user_mapping.role_id` → `role.id`
- `user_mapping.shift_id` → `shift.id`
- `farmer_bank_details.farmer_code` → `farmer_details.farmer_code`
- `collection.code` → `farmer_details.farmer_code`

### Unique Constraints:
- `user.email` - Unique email per user
- `client.email` - Unique email per client
- `farmer_details.farmer_code` - Unique farmer code
- `farmer_details.phone_no` - Unique phone number
- `farmer_details.aadhar_number` - Unique Aadhar number
- `farmer_bank_details.account_number` - Unique bank account
- `farmer_bank_details.ifsc_code` - Unique IFSC code
- `collection.[code, name, shift, date]` - Unique daily collection per farmer per shift

## Notes

1. **Soft Delete**: The system uses soft delete flags (`is_deleted`) in some tables
2. **Audit Trail**: Most tables include `created_at`, `updated_at`, `created_by`, and `updated_by` fields
3. **UUID Primary Keys**: All tables use UUID primary keys for scalability
4. **Enum Constraints**: Several fields use ENUM types to restrict valid values
5. **Timestamps**: Manual timestamp management is used instead of Sequelize auto-timestamps

This ERD represents a dairy management system where users (employees) are mapped to clients (dairy companies) with specific roles and shifts, while tracking farmer information, bank details, and daily milk collections.
