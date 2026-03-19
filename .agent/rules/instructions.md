---
trigger: always_on
---

# Project general coding guidelines

## Comments
- Add comments to make the code easier to understand.
- Add a comment on every backend endpoint that describe what it does. 

## UI Componentization of Pages
- If a UI code can be seperated into it's component, create one for it intead of trying to fit all code inside one page, making the UI code too long.

## Naming Conventions
- Use PascalCase for component names, interfaces, and type aliases
- Use camelCase for variables, object fields, functions, and methods
- Use ALL_CAPS for constants

## API Response Guidelines
- For a successful API response that returns data, only return the data object (e.g., `res.status(code).json(data)`).
- For a successful API response that does not return any data, include a "message" field (e.g., `res.status(code).json({ message: "Success" })`).
- For a failed API response, always use a "message" field to specify the detailed error message which can be displayed to users on the frontend. Do not use any other field (such as "errors") to specify error messages.
- For validation errors, always use status code 422 and include a "message" field only for the error message.

## API Request Guidelines
- Use axios to send request not fetch

## Validation Guidelines
- Use yup for validation in all backend and frontend form logic

## Authentication and Middleware Guidelines
- Use getServerSession for session retrieval in API routes and server-side logic. Do not use getSession on the server.
- In recent versions of Next.js, the "middleware" file convention is deprecated. proxy.ts is now used instead of middleware.ts for middleware logic.

## Import Path Guidelines
- Use Next.js `@/` alias for imports instead of relative paths like `../../`.

## Package installation
- Always check the package.json file to see which packages have already been installed and can be used before installed before installing new once.