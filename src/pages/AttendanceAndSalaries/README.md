# Attendance & Salaries

The page reads and writes attendance and employee payment records under the existing Firebase Realtime Database root:

- `Guruji-1982/Admin-Data/EmployeesData/{employeeId}/Attendance/{YY-MMM}`
- `Guruji-1982/Admin-Data/EmployeesData/{employeeId}/Payments/{Salary|Advance|Bonus}/{YY-MMM}`

## Google / Hindu calendar configuration

Google Calendar API access requires an API key with the Google Calendar API enabled. Add these variables to the **project-root** `.env` file (not inside `src`):

```env
VITE_GOOGLE_CALENDAR_API_KEY=YOUR_GOOGLE_API_KEY
VITE_GOOGLE_CALENDAR_ID=en.indian#holiday@group.v.calendar.google.com
VITE_HINDU_CALENDAR_ID=YOUR_PUBLIC_HINDU_CALENDAR_ID
```

The India holiday calendar is loaded by default. The Hindu calendar ID is optional but must refer to a calendar that is publicly readable through the Google Calendar API. Restrict the API key to the Calendar API and the domains used by the application. Restart the Vite dev server after changing `.env` values.

If the key or calendar is unavailable, the page shows the Google API error / configuration message rather than silently displaying an empty calendar.
