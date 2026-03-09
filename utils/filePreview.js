
export const inferMimeType = (nameOrUrl) => {
  if (!nameOrUrl) return null;

  let lower = nameOrUrl.toLowerCase();

  try {
    const parsed = new URL(nameOrUrl);
    lower = parsed.pathname.toLowerCase();
  } catch {
    lower = lower.split("?")[0].split("#")[0];
  }

  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".docx"))
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  if (lower.endsWith(".doc")) return "application/msword";
  if (lower.endsWith(".rtf")) return "application/rtf";
  if (lower.endsWith(".txt")) return "text/plain";
  if (lower.endsWith(".html")) return "text/html";

  return null;
};

export const getFileName = (url) => {
  if (!url) return "";
  const cleanUrl = url.split("?")[0];
  return cleanUrl.substring(cleanUrl.lastIndexOf("/") + 1);
};
