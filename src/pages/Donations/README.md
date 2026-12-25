# Donations

The Donations screen is a recent four-calendar-day view over each devotee's `donations` child records. It intentionally does not create a separate donor collection. The shared registration and donation tabs live in `Devotees/components/DevoteeForm.jsx` and `Devotees/components/DevoteeInfoModal.jsx`.

`DonationsWorkspace.jsx` powers both Donations and Donor History. Donor History uses the same data and filters without the four-day limit and without the Add Donation control.
