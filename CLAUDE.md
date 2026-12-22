# Job Finder

A small website that shows made-up jobs at a made-up energy company and turns a job into a job ad.
The owner is a complete beginner: explain everything in simple words, without jargon.

## Rules
- Use only plain HTML, CSS and JavaScript. No installation, no login, no database, no AI.
- The main file must be `index.html` in the top folder, so it works with GitHub Pages.
- Keep the jobs in their own file, `jobs.js`, so they are easy to change.
- Use only made-up data. No real company names, people or Korn Ferry content.
- It must look clean and work on a phone.
- Write all text in English.

## What it must do
- Show a list of 10 jobs. Each has a title, department, location, short description and 3 key skills.
- Search by job title and filter by department.
- Click a star to save a job as a favourite, and show only favourites. The browser remembers them (`localStorage`).
- Click a job to see all its details.
- "Create job ad" fills a fixed template (in `app.js`) with the job's details.
- "Copy" copies the finished job ad.
