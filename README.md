# Client - Frontend Application

This is the frontend client for the Silver Stellar application, built with **React** and **Vite**. It serves as the comprehensive user interface for the healthcare management system, providing distinct portals for doctors and administrators.

## Project Description

The client application enables efficient management of healthcare processes:
- **Doctors**: Access a dedicated dashboard to manage appointments, view patient records, and update profile settings.
- **Admins**: oversee the entire platform, including doctor management (approval/activation), user management, and system-wide analytics.

## Features

- **Admin Panel**:
    - **Dashboard**: Visual analytics using Recharts (Patients Overview, Financial Overview).
    - **Doctor Management**: Approve, reject, activate, or deactivate doctor accounts.
    - **User Management**: View and manage patient records.
- **Doctor Panel**:
    - **Dashboard**: personal schedule and appointment overview.
    - **Appointment Management**: View and update appointment status.
    - **Profile Management**: Update personal and professional details.
- **Shared Functionality**:
    - **Authentication**: Secure login flow.
    - **Notifications**: Real-time toast notifications for actions.
    - **PDF Generation**: Generate prescriptions or reports.

## Technologies Used

- **Core**: [React](https://react.dev/), [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) (v4), PostCSS
- **Routing**: [React Router](https://reactrouter.com/)
- **State/Hooks**: React Context API & Hooks
- **HTTP Client**: [Axios](https://axios-http.com/)
- **UI Components & Icons**: [Lucide React](https://lucide.dev/)
- **Charts**: [Recharts](https://recharts.org/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Notifications**: [React Hot Toast](https://react-hot-toast.com/)
- **PDF Generation**: [jspdf](https://artskydj.github.io/jsPDF/docs/jsPDF.html), [html2canvas-pro](https://www.npmjs.com/package/html2canvas-pro)

## Installation

1.  Navigate to the client directory:
    ```bash
    cd client
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

## Usage

### Development Server
To start the development server used for local development:
```bash
npm run dev
```
Access the app at `http://localhost:5173`.

### Production Build
To compile the application for production:
```bash
npm run build
```

### Preview
To locally preview the production build:
```bash
npm run preview
```

### Linting
To run ESLint for code quality:
```bash
npm run lint
```
