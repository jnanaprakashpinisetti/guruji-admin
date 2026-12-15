# State management
The current source uses React Context for authentication and theme state, plus local component state for UI interactions.
Do not add Redux solely to mirror Firebase data. Introduce Redux Toolkit only when multiple distant feature areas need shared, normalized client state, and keep Firebase as the persistence source of truth.
