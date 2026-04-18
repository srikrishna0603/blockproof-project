const API = "https://blockproof-project.onrender.com";

// Inputs
const uploadFileInput = document.getElementById("uploadFile");
const verifyFileInput = document.getElementById("verifyFile");
const uploadFileName = document.getElementById("uploadFileName");
const verifyFileName = document.getElementById("verifyFileName");

// Buttons
const uploadBtn = document.getElementById("uploadBtn");
const verifyBtn = document.getElementById("verifyBtn");
const copyHashBtn = document.getElementById("copyHashBtn");

// Result UI
const resultBox = document.getElementById("resultBox");
const statusBadge = document.getElementById("statusBadge");
const resultMessage = document.getElementById("resultMessage");
const resultHash = document.getElementById("resultHash");
const resultBlockIndex = document.getElementById("resultBlockIndex");
const resultBlockHash = document.getElementById("resultBlockHash");
const resultChainValid = document.getElementById("resultChainValid");

function setFileName(input, output) {
  if (input.files && input.files[0]) {
    output.textContent = input.files[0].name;
  } else {
    output.textContent = "No file selected";
  }
}

function setButtonLoading(button, isLoading, text) {
  if (!button) return;
  button.disabled = isLoading;
  button.textContent = text;
  button.style.opacity = isLoading ? "0.7" : "1";
}

function showResult({ message, type, hash, blockIndex, blockHash, chainValid }) {
  resultBox.classList.remove("hidden", "result-valid", "result-invalid", "result-neutral");
  statusBadge.classList.remove("status-valid", "status-invalid", "status-neutral");

  if (type === "valid") {
    resultBox.classList.add("result-valid");
    statusBadge.classList.add("status-valid");
    statusBadge.textContent = "VALID";
  } else if (type === "invalid") {
    resultBox.classList.add("result-invalid");
    statusBadge.classList.add("status-invalid");
    statusBadge.textContent = "TAMPERED / NOT FOUND";
  } else {
    resultBox.classList.add("result-neutral");
    statusBadge.classList.add("status-neutral");
    statusBadge.textContent = "PROCESSING";
  }

  resultMessage.textContent = message || "-";
  resultHash.textContent = hash || "-";
  resultBlockIndex.textContent = blockIndex || "-";
  resultBlockHash.textContent = blockHash || "-";
  resultChainValid.textContent = chainValid || "-";

  resultBox.scrollIntoView({ behavior: "smooth" });
}

async function uploadFile() {
  const file = uploadFileInput.files[0];

  if (!file) {
    showResult({
      message: "Please choose a file to upload.",
      type: "neutral",
      hash: "-",
      blockIndex: "-",
      blockHash: "-",
      chainValid: "-"
    });
    return;
  }

  setButtonLoading(uploadBtn, true, "Uploading...");

  const formData = new FormData();
  formData.append("document", file);

  try {
    const res = await fetch(`${API}/upload`, {
      method: "POST",
      body: formData
    });

    const data = await res.json();

    showResult({
      message: data.message,
      type: "neutral",
      hash: data.hash,
      blockIndex: data.blockIndex,
      blockHash: data.blockHash,
      chainValid: data.chainValid ? "TRUE" : "FALSE"
    });

  } catch (err) {
    showResult({
      message: "Upload failed. Check if backend is running.",
      type: "invalid",
      hash: "-",
      blockIndex: "-",
      blockHash: "-",
      chainValid: "-"
    });
  }

  setButtonLoading(uploadBtn, false, "Upload to Secure Registry");
}

async function verifyFile() {
  const file = verifyFileInput.files[0];

  if (!file) {
    showResult({
      message: "Please choose a file to verify.",
      type: "neutral",
      hash: "-",
      blockIndex: "-",
      blockHash: "-",
      chainValid: "-"
    });
    return;
  }

  setButtonLoading(verifyBtn, true, "Verifying...");

  const formData = new FormData();
  formData.append("document", file);

  try {
    const res = await fetch(`${API}/verify`, {
      method: "POST",
      body: formData
    });

    const data = await res.json();

    showResult({
      message: data.message,
      type: data.verified ? "valid" : "invalid",
      hash: data.hash,
      blockIndex: data.blockIndex,
      blockHash: data.blockHash,
      chainValid: data.chainValid ? "TRUE" : "FALSE"
    });

  } catch (err) {
    showResult({
      message: "Verification failed. Check backend.",
      type: "invalid",
      hash: "-",
      blockIndex: "-",
      blockHash: "-",
      chainValid: "-"
    });
  }

  setButtonLoading(verifyBtn, false, "Run Integrity Check");
}

document.addEventListener("DOMContentLoaded", () => {
  const launchDemoBtn = document.getElementById("launchDemoBtn");
  const tryDemoBtn = document.getElementById("tryDemoBtn");
  const seeFeaturesBtn = document.getElementById("seeFeaturesBtn");

  if (launchDemoBtn) {
    launchDemoBtn.addEventListener("click", () => {
      document.getElementById("console").scrollIntoView({ behavior: "smooth" });
    });
  }

  if (tryDemoBtn) {
    tryDemoBtn.addEventListener("click", () => {
      document.getElementById("console").scrollIntoView({ behavior: "smooth" });
    });
  }

  if (seeFeaturesBtn) {
    seeFeaturesBtn.addEventListener("click", () => {
      document.getElementById("features").scrollIntoView({ behavior: "smooth" });
    });
  }

  uploadFileInput.addEventListener("change", () => {
    setFileName(uploadFileInput, uploadFileName);
  });

  verifyFileInput.addEventListener("change", () => {
    setFileName(verifyFileInput, verifyFileName);
  });

  uploadBtn.addEventListener("click", (e) => {
    e.preventDefault();
    uploadFile();
  });

  verifyBtn.addEventListener("click", (e) => {
    e.preventDefault();
    verifyFile();
  });

  if (copyHashBtn) {
    copyHashBtn.addEventListener("click", () => {
      const hash = resultHash.textContent;

      if (!hash || hash === "-") {
        alert("No hash to copy!");
        return;
      }

      navigator.clipboard.writeText(hash);
      copyHashBtn.textContent = "Copied!";

      setTimeout(() => {
        copyHashBtn.textContent = "Copy";
      }, 1500);
    });
  }
});