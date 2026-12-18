const STORAGE_KEY = "st-bedes-admin-draft-v1";

const defaultDraft = {
  school: {
    description: "St Bede's High School is a Catholic school where education is shaped by faith, curiosity and care for one another.",
    founded: "",
    ranking: "",
    rankingYear: "",
    passRate: "",
    resultsYear: "",
  },
  headBoy: { name: "", description: "" },
  headGirl: { name: "", description: "" },
  prefects: [{ name: "", description: "" }],
  staff: [
    { name: "", position: "Principal", subject: "", classes: "", description: "" },
    { name: "", position: "Head of Department", subject: "", classes: "Grades 8–9", description: "" },
    { name: "", position: "Teacher", subject: "", classes: "Grades 8–9", description: "" },
  ],
  churchLeaders: [
    { role: "Father", name: "", description: "" },
    { role: "Brothers", name: "", description: "" },
    { role: "Sisters", name: "", description: "" },
  ],
  activities: [
    { name: "Debate", description: "" },
    { name: "Sports", description: "" },
    { name: "Spelling Bee", description: "" },
    { name: "Drama", description: "" },
  ],
  churchActivities: [
    { name: "Bible study", description: "", schedule: "" },
    { name: "Wednesday choir practice", description: "", schedule: "Wednesdays" },
    { name: "Mass", description: "", schedule: "" },
  ],
};

const sections = [
  {
    key: "school",
    title: "School profile",
    description: "Update the homepage description and school performance details.",
    kind: "object",
    fields: [
      { key: "description", label: "School description", type: "textarea" },
      { key: "founded", label: "Year the school started", placeholder: "Year" },
      { key: "ranking", label: "District ranking", placeholder: "Ranking or position" },
      { key: "rankingYear", label: "Ranking year / source", placeholder: "Year and source" },
      { key: "passRate", label: "Pass rate", placeholder: "e.g. 85%" },
      { key: "resultsYear", label: "Pass rate year / source", placeholder: "Year and source" },
    ],
  },
  {
    key: "headBoy",
    title: "Head Boy",
    description: "Add the current Head Boy's details.",
    kind: "object",
    fields: [
      { key: "name", label: "Name", placeholder: "Full name" },
      { key: "description", label: "Description", type: "textarea", placeholder: "Role, year group or short introduction" },
    ],
  },
  {
    key: "headGirl",
    title: "Head Girl",
    description: "Add the current Head Girl's details.",
    kind: "object",
    fields: [
      { key: "name", label: "Name", placeholder: "Full name" },
      { key: "description", label: "Description", type: "textarea", placeholder: "Role, year group or short introduction" },
    ],
  },
  {
    key: "prefects",
    title: "Other prefects",
    itemLabel: "Prefect",
    description: "Add or remove prefects and their short descriptions.",
    kind: "list",
    addLabel: "Add prefect",
    fields: [
      { key: "name", label: "Name", placeholder: "Full name" },
      { key: "description", label: "Description", type: "textarea", placeholder: "Role or short introduction" },
    ],
  },
  {
    key: "staff",
    title: "Staff directory",
    itemLabel: "Staff member",
    description: "Manage the Principal, HODs and teachers, including subjects and Grade 8–9 classes.",
    kind: "list",
    addLabel: "Add staff member",
    fields: [
      { key: "name", label: "Name", placeholder: "Full name" },
      { key: "position", label: "Position", placeholder: "Principal, HOD, Teacher…" },
      { key: "subject", label: "Department / subject", placeholder: "Subject or department" },
      { key: "classes", label: "Classes taught", placeholder: "e.g. Grade 8A, Grade 9B" },
      { key: "description", label: "Description", type: "textarea", placeholder: "Optional short introduction" },
    ],
  },
  {
    key: "churchLeaders",
    title: "Church leadership",
    itemLabel: "Church leader",
    description: "Update the Father, Brothers and Sisters serving the school community.",
    kind: "list",
    addLabel: "Add church leader",
    fields: [
      { key: "role", label: "Role", placeholder: "Father, Brother, Sister…" },
      { key: "name", label: "Name", placeholder: "Name or names" },
      { key: "description", label: "Description", type: "textarea", placeholder: "Congregation, parish or short introduction" },
    ],
  },
  {
    key: "activities",
    title: "School activities",
    itemLabel: "Activity",
    description: "Edit activity names and descriptions, or add and remove activities.",
    kind: "list",
    addLabel: "Add activity",
    fields: [
      { key: "name", label: "Activity", placeholder: "Activity name" },
      { key: "description", label: "Description", type: "textarea", placeholder: "What learners do in this activity" },
    ],
  },
  {
    key: "churchActivities",
    title: "Church activities & schedule",
    itemLabel: "Church activity",
    description: "Manage Bible study, Wednesday choir practice, Mass and their meeting details.",
    kind: "list",
    addLabel: "Add church activity",
    fields: [
      { key: "name", label: "Activity", placeholder: "Activity name" },
      { key: "description", label: "Description", type: "textarea", placeholder: "Short description" },
      { key: "schedule", label: "Schedule", placeholder: "Day, time or schedule details" },
    ],
  },
];

const sectionsContainer = document.querySelector("#editor-sections");
const saveStatus = document.querySelector("#save-status");
const form = document.querySelector("#admin-form");

function cloneDefaultDraft() {
  return JSON.parse(JSON.stringify(defaultDraft));
}

function setStatus(message, isError = false) {
  saveStatus.textContent = message;
  saveStatus.classList.toggle("is-error", isError);
}

function isValidDraft(value) {
  return value && typeof value === "object" &&
    sections.every((section) => {
      if (!(section.key in value)) return false;
      return section.kind === "list"
        ? Array.isArray(value[section.key])
        : value[section.key] && typeof value[section.key] === "object";
    });
}

function loadDraft() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      setStatus("New draft started. Edits will stay in this browser.");
      return cloneDefaultDraft();
    }
    const parsed = JSON.parse(stored);
    if (!isValidDraft(parsed)) throw new Error("The saved draft has an unexpected format.");
    setStatus("Loaded saved draft from this browser.");
    return parsed;
  } catch (error) {
    setStatus(`Could not load the saved draft: ${error.message}`, true);
    return cloneDefaultDraft();
  }
}

let draft = loadDraft();

function saveDraft() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    setStatus("Draft saved in this browser.");
  } catch (error) {
    setStatus(`Could not save this draft: ${error.message}`, true);
  }
}

function createField(section, recordIndex, field, value) {
  const fieldId = `field-${section.key}-${recordIndex ?? "main"}-${field.key}`;
  const wrapper = document.createElement("div");
  wrapper.className = field.type === "textarea" ? "admin-field admin-field-wide" : "admin-field";

  const label = document.createElement("label");
  label.htmlFor = fieldId;
  label.textContent = field.label;

  const control = document.createElement(field.type === "textarea" ? "textarea" : "input");
  control.id = fieldId;
  control.name = fieldId;
  control.value = value ?? "";
  control.placeholder = field.placeholder ?? "";
  if (field.type !== "textarea") control.type = "text";
  control.autocomplete = "off";
  control.addEventListener("input", () => {
    if (section.kind === "object") {
      draft[section.key][field.key] = control.value;
    } else {
      draft[section.key][recordIndex][field.key] = control.value;
    }
    saveDraft();
  });

  wrapper.append(label, control);
  return wrapper;
}

function createRecord(section, record, index) {
  const recordElement = document.createElement("article");
  recordElement.className = "admin-record";

  const recordHeader = document.createElement("div");
  recordHeader.className = "admin-record-heading";
  const recordTitle = document.createElement("h3");
  recordTitle.textContent = `${section.itemLabel} ${index + 1}`;
  recordHeader.append(recordTitle);

  const removeButton = document.createElement("button");
  removeButton.className = "admin-remove-button";
  removeButton.type = "button";
  removeButton.textContent = "Remove";
  removeButton.setAttribute("aria-label", `Remove ${section.itemLabel.toLowerCase()} ${index + 1}`);
  removeButton.addEventListener("click", () => {
    draft[section.key].splice(index, 1);
    renderEditor();
    saveDraft();
  });
  recordHeader.append(removeButton);

  const fields = document.createElement("div");
  fields.className = "admin-fields-grid";
  section.fields.forEach((field) => fields.append(createField(section, index, field, record[field.key])));
  recordElement.append(recordHeader, fields);
  return recordElement;
}

function renderSection(section) {
  const sectionElement = document.createElement("section");
  sectionElement.className = "admin-section";
  sectionElement.setAttribute("aria-labelledby", `heading-${section.key}`);

  const heading = document.createElement("div");
  heading.className = "admin-section-heading";
  const title = document.createElement("h2");
  title.id = `heading-${section.key}`;
  title.textContent = section.title;
  const description = document.createElement("p");
  description.textContent = section.description;
  heading.append(title, description);
  sectionElement.append(heading);

  if (section.kind === "object") {
    const fields = document.createElement("div");
    fields.className = "admin-fields-grid";
    section.fields.forEach((field) => fields.append(createField(section, null, field, draft[section.key][field.key])));
    sectionElement.append(fields);
    return sectionElement;
  }

  const records = document.createElement("div");
  records.className = "admin-record-list";
  draft[section.key].forEach((record, index) => records.append(createRecord(section, record, index)));
  sectionElement.append(records);

  const addButton = document.createElement("button");
  addButton.className = "admin-add-button";
  addButton.type = "button";
  addButton.textContent = `+ ${section.addLabel}`;
  addButton.addEventListener("click", () => {
    const emptyRecord = Object.fromEntries(section.fields.map((field) => [field.key, ""]));
    draft[section.key].push(emptyRecord);
    renderEditor();
    saveDraft();
    document.querySelector(`#field-${section.key}-${draft[section.key].length - 1}-${section.fields[0].key}`)?.focus();
  });
  sectionElement.append(addButton);
  return sectionElement;
}

function renderEditor() {
  sectionsContainer.replaceChildren(...sections.map(renderSection));
}

document.querySelector("#export-draft").addEventListener("click", () => {
  const content = JSON.stringify(draft, null, 2);
  const url = URL.createObjectURL(new Blob([content], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "st-bedes-website-draft.json";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
  setStatus("Draft exported as st-bedes-website-draft.json.");
});

document.querySelector("#reset-draft").addEventListener("click", () => {
  if (!window.confirm("Reset this browser's saved draft to the starter details?")) return;
  try {
    localStorage.removeItem(STORAGE_KEY);
    draft = cloneDefaultDraft();
    renderEditor();
    setStatus("Draft reset to the starter details.");
  } catch (error) {
    setStatus(`Could not reset the saved draft: ${error.message}`, true);
  }
});

form.addEventListener("submit", (event) => event.preventDefault());
document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});
renderEditor();
