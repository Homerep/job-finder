// This file makes the page work. To change the jobs, edit jobs.js instead.

// THE JOB AD TEMPLATE. You can change the words here.
// Each ${...} is a gap that is filled with the job's details.
function createJobAd(job) {
  return `${job.title}
${COMPANY} | ${job.department} | ${job.location}

Are you looking for a new challenge? ${COMPANY} is looking for a new colleague to join our ${job.department} team.

YOUR ROLE
${job.description}

WHAT YOU BRING
${job.skills.map((skill) => "- " + skill).join("\n")}

LOCATION
${job.location}

HOW TO APPLY
Send us your CV and a few lines about why this job interests you.

We look forward to hearing from you!`;
}

const byId = (id) => document.getElementById(id);

// Fills the department menu with every department found in jobs.js.
function fillDepartments() {
  const departments = [...new Set(JOBS.map((job) => job.department))].sort();
  for (const department of departments) {
    byId("department").add(new Option(department, department));
  }
}

// FAVOURITES
// The browser remembers them on this device, under this name.
const FAVOURITES_NAME = "job-finder-favourites";
let favourites = loadFavourites();

function loadFavourites() {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVOURITES_NAME));
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    return new Set(); // Nothing readable was saved, so start empty
  }
}

// A job is recognised by its details, not by its place in the list.
// This way the stars stay correct when you move jobs around in jobs.js.
const favouriteKey = (job) => JSON.stringify([job.title, job.department, job.location]);
const isFavourite = (job) => favourites.has(favouriteKey(job));

function toggleFavourite(job) {
  const key = favouriteKey(job);
  if (!favourites.delete(key)) favourites.add(key);
  try {
    localStorage.setItem(FAVOURITES_NAME, JSON.stringify([...favourites]));
    byId("save-problem").textContent = "";
  } catch {
    byId("save-problem").textContent = "Your browser does not allow saving. Your favourites will be lost when you close this page.";
  }
}

// Makes the star button for one job in the list.
function createStar(job) {
  const star = document.createElement("button");
  star.type = "button";
  star.className = "star";
  star.setAttribute("aria-label", `Favourite: ${job.title}`);
  const update = () => {
    star.textContent = isFavourite(job) ? "★" : "☆";
    star.setAttribute("aria-pressed", isFavourite(job));
  };
  update();
  star.addEventListener("click", () => {
    toggleFavourite(job);
    update();
    if (byId("only-favourites").checked) {
      showMatchingJobs(); // The job leaves the list
      byId("only-favourites").focus({ preventScroll: true });
    }
  });
  return star;
}

function updateFavouriteButton() {
  byId("favourite").textContent = isFavourite(getOpenJob()) ? "★ Saved as favourite" : "☆ Save as favourite";
}

// Shows the jobs that match the search box, the department menu and the favourites box.
function showMatchingJobs() {
  const words = byId("search").value.trim().toLowerCase();
  const department = byId("department").value;
  const onlyFavourites = byId("only-favourites").checked;
  const list = byId("job-list");
  list.replaceChildren();

  JOBS.forEach((job, index) => {
    if (!job.title.toLowerCase().includes(words)) return;
    if (department && job.department !== department) return;
    if (onlyFavourites && !isFavourite(job)) return;

    const title = document.createElement("h2");
    title.textContent = job.title;
    const info = document.createElement("p");
    info.textContent = `${job.department} · ${job.location}`;
    const card = document.createElement("a");
    card.className = "job-card";
    card.href = `#job-${index + 1}`;
    card.append(title, info);
    const item = document.createElement("li");
    item.append(card, createStar(job));
    list.append(item);
  });

  const count = list.children.length;
  byId("count").textContent = count === 1 ? "1 job" : `${count} jobs`;
  byId("no-results").hidden = count > 0;
  if (onlyFavourites && !JOBS.some(isFavourite)) {
    byId("no-results").textContent = "You have no favourites yet. Click the star on a job to save it.";
  } else if (onlyFavourites) {
    byId("no-results").textContent = "None of your favourites match. Try another word, choose “All departments” or untick “Show only my favourites”.";
  } else {
    byId("no-results").textContent = "No jobs found. Try another word or choose “All departments”.";
  }
}

// The end of the web address (such as #job-3) says which job is open.
// This lets the browser's own back button work too.
function getOpenJob() {
  const match = location.hash.match(/^#job-(\d+)$/);
  return match ? JOBS[Number(match[1]) - 1] : undefined;
}

let listPosition = 0; // How far down the list you were

function showScreen() {
  const job = getOpenJob();
  if (job && !byId("list-screen").hidden) listPosition = window.scrollY;
  byId("list-screen").hidden = Boolean(job);
  byId("detail-screen").hidden = !job;

  if (!job) {
    document.title = "Job Finder";
    showMatchingJobs(); // A star may have changed on the details page
    window.scrollTo(0, listPosition);
    return;
  }

  document.title = `${job.title} - Job Finder`;
  byId("job-title").textContent = job.title;
  byId("job-department").textContent = job.department;
  byId("job-location").textContent = job.location;
  byId("job-description").textContent = job.description;
  byId("job-skills").replaceChildren(...job.skills.map((skill) => {
    const item = document.createElement("li");
    item.textContent = skill;
    return item;
  }));
  updateFavouriteButton();
  byId("ad-area").hidden = true;
  byId("job-title").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function showJobAd() {
  const box = byId("ad-text");
  box.value = createJobAd(getOpenJob());
  byId("copy-message").textContent = "";
  byId("ad-area").hidden = false;
  // Make the box tall enough to show the whole ad.
  box.style.height = "auto";
  box.style.height = `${box.scrollHeight + 4}px`;
  byId("ad-area").scrollIntoView();
}

async function copyJobAd() {
  const box = byId("ad-text");
  const message = byId("copy-message");
  try {
    await navigator.clipboard.writeText(box.value);
    message.textContent = "Copied!";
  } catch {
    // The browser blocked copying, so select the text for the visitor.
    box.focus();
    box.select();
    message.textContent = "The text is selected. Please copy it yourself (Ctrl+C, or Cmd+C on a Mac).";
  }
}

if (typeof JOBS === "undefined") {
  byId("problem").hidden = false; // jobs.js has a typing mistake
} else {
  byId("company-name").textContent = COMPANY;
  fillDepartments();
  showMatchingJobs();
  showScreen();
  byId("search").addEventListener("input", showMatchingJobs);
  byId("department").addEventListener("change", showMatchingJobs);
  byId("only-favourites").addEventListener("change", showMatchingJobs);
  byId("favourite").addEventListener("click", () => {
    toggleFavourite(getOpenJob());
    updateFavouriteButton();
  });
  byId("create-ad").addEventListener("click", showJobAd);
  byId("copy-ad").addEventListener("click", copyJobAd);
  window.addEventListener("hashchange", showScreen);
  // Keep the stars the same when the page is open in two tabs.
  window.addEventListener("storage", () => {
    favourites = loadFavourites();
    showMatchingJobs();
    if (getOpenJob()) updateFavouriteButton();
  });
}
