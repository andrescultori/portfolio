/* Feature flags for home-page sections that are being cut from the public
   site for now but should stay fully implemented and one flag-flip away
   from coming back — André wants the Process section and the side-projects
   ("Apps") list hidden, without deleting the code that renders them.
   The About details table is on again (André, 2026-12-19): experience,
   education, tools, languages and location are what recruiters check.

   renderHeader() in public-chrome.mjs also reads `process` to hide the
   corresponding nav link (desktop + mobile) whenever that section is off —
   a nav link to a hidden section would be a dead anchor. */
export const HOME_SECTIONS = {
  process: false,
  sideProjects: false,
  aboutDetails: true,
};
