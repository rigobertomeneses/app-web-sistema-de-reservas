# React admin panel

| ID | Requirement |
|---|---|
| PAN-01 | One HTTP client that adds the token and `X-Tenant`; no request built elsewhere |
| PAN-02 | Server state with a cache layer (TanStack Query or equivalent): no manual fetching in effects |
| PAN-03 | Create and edit on their own routes, not in modals: they can be linked, reloaded and tested |
| PAN-04 | Every screen handles loading, empty and error states |
| PAN-05 | Forms validate on the client and also show the API's validation errors per field |
| PAN-06 | Hiding a button is never the only access control: the API denies too |
| PAN-07 | TypeScript strict; ESLint clean on touched files; component tests for forms and lists |
| PAN-08 | Built to static files; the API URL comes from build-time configuration |
