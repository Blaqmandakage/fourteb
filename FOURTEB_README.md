# FOURTEB School Management API

A backend-first school management system built with **Node.js, Express.js, MongoDB, and Mongoose**. The API supports staff authentication, student registration, class management, guardians, attendance, dashboard summaries, and academic sessions.

**Live API:** https://fourteb.onrender.com  
**GitHub repository:** https://github.com/Blaqmandakage/fourteb

> Deployment note: The Render service URL has been provided. Confirm that the service is currently healthy and that its MongoDB Atlas connection succeeds before treating the live API as fully operational.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Deployment and Environment Configuration](#deployment-and-environment-configuration)
- [Authentication and Authorization](#authentication-and-authorization)
- [API Base URL](#api-base-url)
- [API Endpoints](#api-endpoints)
- [Student Records and File Storage](#student-records-and-file-storage)
- [Academic Sessions](#academic-sessions)
- [Error Handling](#error-handling)
- [Local Installation](#local-installation)
- [Deployment](#deployment)
- [Security Notes](#security-notes)
- [Current Scope and Future Work](#current-scope-and-future-work)

## Project Overview

FOURTEB is a school management backend designed to manage school records and daily administrative operations. The project has been developed backend-first, with endpoints tested progressively before frontend integration.

The school class levels currently supported are:

- Creche
- Nursery 1
- Nursery 2
- Primary 1
- Primary 2
- Primary 3
- Primary 4
- Primary 5

**Fee management is not part of the current project scope.**

## Technology Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JSON Web Tokens (JWT)
- **Password security:** bcryptjs
- **Image and file storage:** Cloudinary
- **File uploads:** Multer and multer-storage-cloudinary
- **PDF generation:** PDFKit
- **Cross-origin requests:** CORS
- **Deployment:** Render
- **Source control:** Git and GitHub

## Project Structure

The backend application is located in the `backend` directory of the GitHub repository.

```text
fourteb/
└── backend/
    ├── config/
    │   ├── cloudinary.js
    │   └── databaseConfig.js
    ├── controllers/
    │   ├── academicSessionController.js
    │   ├── attendanceController.js
    │   ├── classController.js
    │   ├── dashboardController.js
    │   ├── guardianController.js
    │   ├── studentController.js
    │   ├── studentPDFController.js
    │   └── ...
    ├── middleware/
    │   ├── authenticate.js
    │   ├── authorizeRoles.js
    │   ├── errorHandler.js
    │   ├── notFound.js
    │   └── studentUpload.js
    ├── models/
    │   ├── AcademicSession.js
    │   ├── Attendance.js
    │   ├── Student.js
    │   ├── guardian.js
    │   └── ...
    ├── routes/
    │   ├── academicSessionRoutes.js
    │   ├── attendanceRoutes.js
    │   ├── authRoutes.js
    │   ├── classRoutes.js
    │   ├── dashboardRoutes.js
    │   ├── guardianRoutes.js
    │   ├── staffRoutes.js
    │   ├── studentRoutes.js
    │   └── ...
    ├── scripts/
    │   └── createFirstAdmin.js
    ├── utils/
    │   └── generateStudentPDF.js
    ├── app.js
    ├── server.js
    ├── package.json
    └── .gitignore
```

This is a representative structure based on the modules developed so far. Keep the actual filenames in the repository as the source of truth.

## Deployment and Environment Configuration

The project is connected to GitHub and configured as a Render Node web service.

- **Repository:** `https://github.com/Blaqmandakage/fourteb`
- **Branch:** `master`
- **Render service:** `https://fourteb.onrender.com`
- **Render root directory:** `backend`
- **Build command:** `npm install`
- **Start command:** `npm start`
- **Node entry point:** `server.js`

The server connects to MongoDB before starting Express and listens on Render's assigned port:

```js
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`FOURTEB server running on port ${PORT}`);
});
```

### Environment variables

Create a `.env` file locally, and configure the same keys in Render's Environment settings:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Do not commit `.env` to GitHub. The repository `.gitignore` should exclude at least:

```gitignore
node_modules/
.env
.env.*
!.env.example
```

Render provides its own `PORT` value in production; the local fallback `5000` is for development.

## Authentication and Authorization

Protected endpoints use JWT authentication.

1. A staff member logs in through the login endpoint.
2. The API verifies the password using bcrypt.
3. The API returns a JWT.
4. The client sends the token on protected requests using:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The authentication middleware verifies the token and checks that the associated user account is active. Role-based authorization is applied to protected routes.

Roles used in the staff system include:

- `admin`
- `registrar`
- `teacher`
- `accountant`

The exact permissions are enforced by the route middleware. The endpoint catalogue below identifies the intended access levels for the implemented routes.

## API Base URL

Local development:

```text
http://localhost:5000/fourteb/school
```

Production:

```text
https://fourteb.onrender.com/fourteb/school
```

### Health / root test endpoint

```http
GET /fourteb/school
```

Expected response:

```json
{
  "success": true,
  "message": "FOURTEB API is running"
}
```

## API Endpoints

All routes below are relative to `/fourteb/school`. Protected endpoints require a valid Bearer token unless stated otherwise.

### Authentication

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/auth/login` | Staff login and JWT issuance | Public |

### Staff management

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/staff` | Create staff account | Admin |
| GET | `/staff` | List staff | Admin |
| GET | `/staff/:id` | Get one staff member | Admin |
| PUT | `/staff/:id` | Update staff member | Admin |
| DELETE | `/staff/:id` | Deactivate staff member | Admin |
| PATCH | `/staff/:id/reactivate` | Reactivate staff member | Admin |

Staff deactivation is a soft deactivation; it does not mean the staff record is permanently deleted.

### Students

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/students` | Register student (multipart form upload with `studentPhoto`) | Admin, Registrar |
| GET | `/students` | List students | Admin, Registrar |
| GET | `/students/:id` | Get student by ID | Admin, Registrar |
| PUT | `/students/:id` | Update student details | Admin, Registrar |
| PATCH | `/students/:id/deactivate` | Deactivate student | Admin, Registrar |
| PATCH | `/students/:id/reactivate` | Reactivate student | Admin, Registrar |
| PATCH | `/students/:id/promote` | Promote student to another class/session | Admin, Registrar |
| PATCH | `/students/:id/photo` | Replace student photo | Admin, Registrar |

Student registration requires a photo upload. The upload field name is `studentPhoto`.

### Classes

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/classes` | List school classes and active student counts | Admin, Registrar |
| GET | `/classes/summary` | Class distribution summary | Admin, Registrar |
| GET | `/classes/:className/students` | List active students in a class | Admin, Registrar |

For class names containing spaces, URL-encode the value. Example: `Primary%201`.

### Guardians

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/guardians` | Create guardian | Admin, Registrar |
| GET | `/guardians` | List guardians | Admin, Registrar |
| GET | `/guardians/:id` | Get guardian | Admin, Registrar |
| GET | `/guardians/:id/students` | List students linked to a guardian | Admin, Registrar |
| PUT | `/guardians/:id` | Update guardian | Admin, Registrar |
| PATCH | `/guardians/:id/deactivate` | Deactivate guardian | Admin, Registrar |
| PATCH | `/guardians/:id/reactivate` | Reactivate guardian | Admin, Registrar |
| POST | `/guardians/link-student` | Link guardian to student | Admin, Registrar |
| DELETE | `/guardians/unlink-student` | Unlink guardian from student | Admin, Registrar |

A student can be linked to multiple guardians, and a guardian can be linked to multiple students. Unlinking removes the relationship; it does not delete either record.

### Attendance

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/attendance` | Mark attendance | Admin, Registrar, Teacher |
| GET | `/attendance/class` | Get class attendance | Admin, Registrar, Teacher |
| GET | `/attendance/student/:studentId` | Get a student's attendance records | Admin, Registrar, Teacher |
| GET | `/attendance/student/:studentId/summary` | Get a student's attendance summary | Admin, Registrar, Teacher |
| PUT | `/attendance/:attendanceId` | Update attendance record | Admin, Registrar, Teacher |
| DELETE | `/attendance/:attendanceId` | Soft-delete attendance record | Admin, Registrar |

Attendance statuses supported by the model are `Present`, `Absent`, `Late`, and `Excused`. Attendance deletion is implemented as a soft delete.

### Dashboard

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/dashboard/overview` | Student and staff totals | Admin |
| GET | `/dashboard/class-distribution` | Active student distribution by class | Admin |
| GET | `/dashboard/recent-students` | Five most recently created student records | Admin |
| GET | `/dashboard/recent-staff` | Five most recently created staff records | Admin |
| GET | `/dashboard/attendance-today` | Today's attendance overview | Admin |

### Academic sessions

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/academic-sessions` | Create academic session | Admin |
| GET | `/academic-sessions` | List academic sessions | Admin |
| GET | `/academic-sessions/:id` | Get one academic session | Admin |
| PUT | `/academic-sessions/:id` | Update academic session | Admin |
| PATCH | `/academic-sessions/:id/set-current` | Set current academic session | Admin |
| PATCH | `/academic-sessions/:id/deactivate` | Deactivate academic session | Admin |
| PATCH | `/academic-sessions/:id/reactivate` | Reactivate academic session | Admin |

The controller is intended to prevent deactivation of the current academic session. It should also reject attempts to set an inactive session as current.

## Student Records and File Storage

### Student photos

- Uploaded using Multer and Cloudinary storage.
- Cloudinary folder: `fourteb/students`.
- Image resizing limit: 500 × 500 pixels.
- Maximum upload size configured in the upload middleware: 5 MB.
- Accepted formats configured for storage: JPG, JPEG, and PNG.
- Multipart field name: `studentPhoto`.

### Student PDF records

Student PDF records are generated using PDFKit and uploaded to Cloudinary as raw PDF assets. The generated file URL, public ID, and generation timestamp are stored on the student record.

The current download endpoint redirects to the stored Cloudinary URL. Because student records contain personal information, review Cloudinary delivery permissions and implement private, authenticated delivery before production use with real student data.

## Error Handling

The application includes central not-found and error-handling middleware. Successful responses use a JSON structure with fields such as `success`, `message`, and `data`. Error responses include a meaningful message and an appropriate HTTP status code.

Common status codes:

- `200 OK` — request succeeded.
- `201 Created` — resource created.
- `400 Bad Request` — invalid request or business-rule violation.
- `401 Unauthorized` — missing or invalid authentication.
- `403 Forbidden` — authenticated user lacks permission or account is inactive.
- `404 Not Found` — requested resource or route was not found.
- `409 Conflict` — duplicate resource, where handled.
- `500 Internal Server Error` — unexpected server error.

## Local Installation

### Requirements

- Node.js and npm
- MongoDB connection (local MongoDB or MongoDB Atlas)
- Cloudinary account for photo/PDF storage

### Setup

Clone the repository:

```bash
git clone https://github.com/Blaqmandakage/fourteb.git
cd fourteb/backend
```

Install dependencies:

```bash
npm install
```

Create the `.env` file using the environment variable template above, then start the development server:

```bash
npm run dev
```

For production-style local startup:

```bash
npm start
```

### Create the first administrator

The project includes a script:

```bash
npm run create-admin
```

It uses the `FIRST_ADMIN_*` environment variables configured for the initial administrator. Use this only as intended by the script, and remove temporary first-admin credentials from the deployment environment after the administrator has been created.

## Deployment

The Render service is configured with:

- Runtime: Node
- Branch: `master`
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`

To deploy later code changes:

```bash
git add .
git commit -m "Describe your changes"
git push origin master
```

Render can then build and deploy the updated commit from the connected GitHub repository.

After each deployment, verify the health endpoint:

```text
https://fourteb.onrender.com/fourteb/school
```

Also verify that the Render logs show a successful MongoDB connection and that protected endpoints work with a valid JWT.

## Security Notes

- Never commit `.env` or credentials to GitHub.
- Use a strong, unique `JWT_SECRET`.
- Rotate any database password or API secret that has been exposed.
- Restrict database network access where practical; `0.0.0.0/0` allows connections from any IP and should be treated as a broad access rule.
- Use least-privilege MongoDB database credentials where practical.
- Keep student records and PDF files private; do not expose personal student information through public file URLs.
- Remove temporary upload-test and protected-test routes before production if they are no longer needed.
- Review dependency audit warnings and update packages carefully. Avoid blindly running `npm audit fix --force`, which can introduce breaking changes.

## Current Scope and Future Work

The following modules have been implemented and tested progressively during development: authentication/staff management, students, classes, guardians, attendance, dashboard summaries, and academic sessions. The user reported successful HTTP responses for the principal endpoints during local testing.

Before considering the deployment production-ready, complete a live smoke test and review:

1. Confirm Render connects successfully to MongoDB Atlas.
2. Test the public health endpoint.
3. Test admin login and a protected endpoint.
4. Confirm Cloudinary photo upload and PDF generation work from Render.
5. Remove temporary test routes.
6. Review student PDF privacy and access control.
7. Review input validation, pagination, and dependency vulnerabilities.
8. Update this README whenever endpoint behavior or route permissions change.

**Not included:** fee management.
