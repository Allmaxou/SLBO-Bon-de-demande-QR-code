const DEFAULT_DOCUMENT_ID = "12";

const DOCUMENTS = {
  "12": {
    title: "Bon de demande 12",
    scanCode: "SLBO_V12",
    version: "12",
    deployedAt: "2026-01-01",
    updatedAt: "2026-10-28",
    formUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeXivN6hTNKUAm4Ndn8sf7jbESYNhTgTKLOusiykeP3eLQxJg/viewform?usp=send_form"
  }
};


const titleElement = document.querySelector("#document-title");
const scanCodeElement = document.querySelector("#scan-code");
const dateElement = document.querySelector("#document-date");
const formLinkElement = document.querySelector("#form-link");
const noFormMessageElement = document.querySelector("#no-form-message");
const statusElement = document.querySelector("#status-message");

function showError(message) {
  statusElement.textContent = message;
  statusElement.hidden = false;
}

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("fr-BE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(date);
}

function isGoogleFormUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "docs.google.com" &&
      url.pathname.startsWith("/forms/");
  } catch {
    return false;
  }
}

function getDocumentId() {
  const params = new URLSearchParams(window.location.search);
  return params.get("doc") || params.get("v") || DEFAULT_DOCUMENT_ID;
}

function getScanSide() {
  const side = new URLSearchParams(window.location.search).get("side")?.toLowerCase();

  if (side === "recto" || side === "verso") {
    return side;
  }

  return null;
}

function displayDocument(documentData, id) {
  const scanSide = getScanSide();

  titleElement.textContent = documentData.title;
  const sideSuffix = scanSide ? `_${scanSide}` : "";
  scanCodeElement.textContent = `${documentData.scanCode}${sideSuffix} ${documentData.deployedAt}`;
  dateElement.textContent = formatDate(documentData.updatedAt);
  dateElement.dateTime = documentData.updatedAt;

  if (isGoogleFormUrl(documentData.formUrl)) {
    formLinkElement.href = documentData.formUrl;
    formLinkElement.hidden = false;
    return;
  }

  noFormMessageElement.hidden = false;
  showError(`Le formulaire du document ${id} n'est pas configuré.`);
}

function loadDocument() {
  const id = getDocumentId();
  const documentData = DOCUMENTS[id];

  if (!documentData) {
    titleElement.textContent = "Document introuvable";
    showError(`Le document demandé (${id}) n'existe pas. Vérifiez le QR code ou contactez l'établissement.`);
    return;
  }

  displayDocument(documentData, id);
  document.title = `${documentData.title} | Établissement`;
}


loadDocument();
