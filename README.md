# HENNGE Frontend Challenge - Password Validation Form

A React-based password validation form implementation for the HENNGE Global Internship Program challenge.

## Features

- ✅ Real-time password validation with dynamic criteria display
- ✅ Client-side validation for password requirements
- ✅ API integration with Bearer token authentication
- ✅ Comprehensive error handling (500, 401/403, password not allowed)
- ✅ Accessible form with ARIA labels and attributes
- ✅ Responsive design with clean UI

## Password Requirements

- At least 10 characters long
- At most 24 characters long
- Cannot contain spaces
- Must contain at least one number
- Must contain at least one uppercase letter
- Must contain at least one lowercase letter

## Tech Stack

- **React 19.0.0** - UI framework
- **TypeScript 5.7.2** - Type safety
- **Vite 6.0.6** - Build tool
- **Biome** - Linting and formatting

## Installation

```bash
npm install
# or
pnpm install
```

## Development

```bash
npm run dev
# or
pnpm dev
```

## Build

```bash
npm run build
# or
pnpm build
```

## Project Structure

```
src/
  ├── create-user-form.tsx  # Main form component
  ├── app.tsx               # App component
  ├── main.tsx              # Entry point
  └── style.css             # Global styles
```

## Challenge Requirements

This project was developed as part of the HENNGE Frontend Challenge, implementing:

1. ✅ Form validation with dynamic criteria display
2. ✅ API integration with authentication
3. ✅ Error handling for various API responses
4. ✅ Accessibility features (ARIA labels, aria-invalid)
5. ✅ Client-side validation before API submission

## License

This project was created for the HENNGE Global Internship Program challenge.

