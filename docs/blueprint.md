# **App Name**: Civisight

## Core Features:

- Issue Reporting: Allows citizens to report civic issues by uploading a photo and providing a description.
- AI Image Analysis: Uses the Gemini Vision API as a tool to analyze the uploaded image and pre-fill the issue description field with a summary of the detected civic issue.
- Geolocation Capture: Automatically captures the user's GPS location using the browser's Geolocation API.
- Report Submission: Submits the report data (image, description, location, timestamp) to Firebase Firestore.
- Admin Dashboard: Displays all submitted issue reports in real-time, sorted by submission date, with an interface to view/filter them and their details.
- Status Update: Allows administrators to update the status of an issue (e.g., New, In Progress, Resolved) in real-time, reflecting the update in Firestore.

## Style Guidelines:

- Primary color: A deep, saturated blue (#3F51B5) evokes a sense of trust, stability, and civic responsibility.
- Background color: Light gray (#F0F2F5). The light background creates a clean and modern backdrop that ensures legibility, while harmonizing well with the blue hues.
- Accent color: A vibrant yellow-gold (#FFC107). Used sparingly for call-to-action buttons and highlights, the gold provides a contrast and indicates importance without overwhelming the design.
- Body and headline font: 'Inter', a grotesque sans-serif with a modern look.
- Code font: 'Source Code Pro' for displaying code snippets.
- Use simple, clear icons from a set like Material Icons to represent different issue types and status indicators.
- Use subtle loading animations during image analysis and report submission to provide feedback to the user.