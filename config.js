/*
  Aditi & Omkar — Premium Engagement Invitation
  config.js — single source of truth for all event details.

  NOTE: This file is loaded as a classic <script> (not a module), so it must
  never use `export`. It publishes the config on `window.CONFIG`.
*/

window.CONFIG = {
  // Couple
  brideName: "Aditi Rajput",
  groomName: "Omkar Shinde",
  brideFirstName: "Aditi",
  groomFirstName: "Omkar",

  // Families
  brideFamily: "Rajput Family",
  groomFamily: "Shinde Family",

  // Engagement: Monday, 14 December 2026 at 5:00 PM IST
  engagementDate: new Date("2026-12-14T17:00:00+05:30"),
  engagementTime: "5:00 PM ONWARDS",
  engagementDay: "Monday",
  engagementDateLabel: "14 December 2026",

  // Venue
  venueName: "Shreyash Banquets",
  venueAddress: "HXJQ+PGX, Phata, near Lifeline Hospital, Wagholi, Kesnand, Pune, Maharashtra 412207, India",
  venueCity: "Pune",
  googleMapsUrl: "https://www.google.com/maps/dir/?api=1&destination=Shreyash+Banquets%2C+Wagholi%2C+Kesnand%2C+Pune%2C+Maharashtra+412207",

  // Music — a soft instrumental is synthesised in the browser, so no audio
  // file is required. Set `musicPath` to a real file to use your own track.
  musicPath: "",
  musicTitle: "Instrumental Serenade",

  // Share text
  shareMessage: "You are warmly invited to celebrate the engagement of Aditi Rajput & Omkar Shinde on Monday, 14 December 2026 at 5:00 PM ONWARDS IST at Shreyash Banquets, Pune.",

  language: "en"
};
