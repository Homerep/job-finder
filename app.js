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

// Shows the jobs that match the search box and the department menu.
function showMatchingJobs() {
  const words = byId("search").value.trim().toLowerCase();
  const department = byId("department").value;
  const list = byId("job-list");
  list.replaceChildren();

  JOBS.forEach((job, index) => {
    if (!job.title.toLowerCase().includes(words)) return;
    if (department && job.department !== department) return;

    const title = document.createElement("h2");
    title.textContent = job.title;
    const info = document.createElement("p");
    info.textContent = `${job.department} · ${job.location}`;
    const card = document.createElement("a");
    card.className = "job-card";
    card.href = `#job-${index + 1}`;
    card.append(title, info);
    const item = document.createElement("li");
    item.append(card);
    list.append(item);
  });

  const count = list.children.length;
  byId("count").textContent = count === 1 ? "1 job" : `${count} jobs`;
  byId("no-results").hidden = count > 0;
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
  byId("create-ad").addEventListener("click", showJobAd);
  byId("copy-ad").addEventListener("click", copyJobAd);
  window.addEventListener("hashchange", showScreen);
}
