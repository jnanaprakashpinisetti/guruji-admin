# Attendance & Salaries

Attendance is stored at `Guruji-1982/Admin-Data/EmployeesData/{EMP-ID}/Attendance/{YY-MMM}/{DD}`. A single click marks Present; a double click marks Absent.

Salary, Advance and Bonus payment entries are stored at `Guruji-1982/Admin-Data/EmployeesData/{EMP-ID}/Payments/{Salary|Advance|Bonus}/{YY-MMM}/{entryId}`.

## Google Calendar integration

To load public Google Calendar events, configure `VITE_GOOGLE_CALENDAR_API_KEY` in the Vite environment. The default calendar ID is `en.indian#holiday@group.v.calendar.google.com`; override it with `VITE_HINDU_CALENDAR_ID` if your organisation uses a different public Hindu festival calendar. Restrict the API key to the Google Calendar API and your deployed domains. Without this key, attendance and payment features continue to work and the page displays a configuration note.
