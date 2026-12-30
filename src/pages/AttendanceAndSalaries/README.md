# Attendance & Salaries

Attendance is stored at `Guruji-1982/Admin-Data/EmployeesData/{EMP-ID}/Attendance/{YY-MMM}/{DD}`. Select Present, Absent, Leave or Clear, then click a date box to apply the selected status.

Salary, Advance and Bonus payment entries are stored at `Guruji-1982/Admin-Data/EmployeesData/{EMP-ID}/Payments/{Salary|Advance|Bonus}/{Salary/Advance|Bonus-YY-MMM}/{NN}`.

## Google Calendar integration

To load public Google Calendar events, configure `VITE_GOOGLE_CALENDAR_API_KEY` in the Vite environment. The default calendar ID is `en.indian#holiday@group.v.calendar.google.com`; override it with `VITE_HINDU_CALENDAR_ID` if your organisation uses a different public Hindu festival calendar. Restrict the API key to the Google Calendar API and your deployed domains. Without this key, attendance and payment features continue to work and the page displays a configuration note.


## Calendar configuration

Create/update the Vite environment file with:

```env
VITE_GOOGLE_CALENDAR_API_KEY=your_google_calendar_api_key
VITE_HINDU_CALENDAR_ID=en.indian#holiday@group.v.calendar.google.com
```

Enable Google Calendar API in the Google Cloud project, make sure the calendar is publicly readable, and restrict the API key to the Google Calendar API and your deployed web origins. The page now displays the API's actual error response when loading fails. Restart the Vite dev server after changing environment variables.
