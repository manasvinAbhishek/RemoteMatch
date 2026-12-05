const resumeFileForm = document.getElementById("resumeFileForm");
const resumeFile = document.getElementById("resumeFile");
const resumeFileStatus = document.getElementById("resumeFileStatus");
const maxResumeBytes = 10 * 1024 * 1024;
let validationRequest = 0;

async function validateResumeFile(file) {
  if (!file) return "Choose a PDF or DOCX file first.";

  const extension = file.name.split(".").pop().toLowerCase();
  if (!/\.(pdf|docx)$/i.test(file.name)) return "Choose a PDF or DOCX file.";
  if (file.size === 0) return "This file is empty. Choose another file.";
  if (file.size > maxResumeBytes) return "This file exceeds 10 MB. Choose a smaller file.";

  const header = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  const isPdf = String.fromCharCode(...header) === "%PDF-";
  const isZip = header[0] === 0x50 && header[1] === 0x4b &&
    header[2] === 0x03 && header[3] === 0x04;
  if (extension === "pdf" ? !isPdf : !isZip) {
    return "The file header does not match its extension. Choose another file.";
  }

  return `Selected: ${file.name}. File header checked on this device. Paste the resume text below to compare it with a job description.`;
}

function clearValidation() {
  validationRequest += 1;
  resumeFileStatus.textContent = "";
}

resumeFile.addEventListener("change", clearValidation);
resumeFileForm.addEventListener("reset", clearValidation);
resumeFileForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const request = ++validationRequest;
  resumeFileStatus.textContent = "Checking file…";

  let message;
  try {
    message = await validateResumeFile(resumeFile.files[0]);
  } catch {
    message = "The file could not be read. Select it again or choose another file.";
  }

  if (request === validationRequest) resumeFileStatus.textContent = message;
});
