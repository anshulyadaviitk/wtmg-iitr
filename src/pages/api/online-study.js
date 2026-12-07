
const SHEET_ID = "1AuCpQjHD_MQwovqAbfwfHbBwTyrhXfV0B0qqJfAubhk";
const SHEET_GID = "2092070335";

function parseCSV(csv) {
  const rows = [];
  let row = [];
  let cell = "";
  let insideQuotes = false;

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    const next = csv[i + 1];

    if (char === '"' && insideQuotes && next === '"') {
      cell += '"';
      i++;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === "," && !insideQuotes) {
      row.push(cell);
      cell = "";
    } else if (
      (char === "\n" || char === "\r") &&
      !insideQuotes
    ) {
      if (char === "\r" && next === "\n") i++;

      row.push(cell);

      if (row.some((v) => v.trim() !== "")) {
        rows.push(row);
      }

      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }

  row.push(cell);

  if (row.some((v) => v.trim() !== "")) {
    rows.push(row);
  }

  return rows;
}

function normalizeHeader(value) {
  return value
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  try {
    const sheetURL =
      `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${SHEET_GID}`;

    const response = await fetch(sheetURL, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Unable to fetch Google Sheet");
    }

    const csv = await response.text();

    if (
      csv.trim().startsWith("<") ||
      csv.trim().toLowerCase().includes("<html")
    ) {
      throw new Error(
        "Google Sheet is private. Enable Anyone with the link - Viewer."
      );
    }

    const rows = parseCSV(csv);

    if (rows.length <= 1) {
      return res.status(200).json([]);
    }

    const headers = rows[0].map(normalizeHeader);

    // All columns are optional
    const getIndex = (...names) =>
      headers.findIndex((header) => names.includes(header));

    const indexes = {
      id: getIndex("id"),
      title: getIndex("title"),
      description: getIndex("discription", "description"),
      link: getIndex("link", "url"),
      platform: getIndex("platformname", "platform"),
      image: getIndex("imagename", "image", "coverimage"),
      course: getIndex("coursename", "course", "course_name"),
    };

    const getValue = (row, index) => {
      if (index === -1) return "";
      return String(row[index] || "").trim();
    };

    const dataRows = rows.slice(1).filter((row) =>
      row.some((value) => String(value).trim() !== "")
    );

    const courses = dataRows.map((row, index) => {
      const id = getValue(row, indexes.id);
      const rawLink = getValue(row, indexes.link);
      const image = getValue(row, indexes.image);

      let safeLink = "";

      try {
        const parsedURL = new URL(rawLink);

        if (
          parsedURL.protocol === "https:" ||
          parsedURL.protocol === "http:"
        ) {
          safeLink = parsedURL.href;
        }
      } catch {
        safeLink = "";
      }

      const safeImageName =
        /^[a-zA-Z0-9._-]+$/.test(image) &&
        image !== "." &&
        image !== ".."
          ? image
          : "";

      return {
        id: id || `resource-${index + 1}`,
        title:
          getValue(row, indexes.title) ||
          `Learning Resource ${index + 1}`,
        description: getValue(row, indexes.description),
        link: safeLink,
        platform_name: getValue(row, indexes.platform),
        image_name: safeImageName,
        course_name: getValue(row, indexes.course),
      };
    });

    const filteredCourses = courses.filter((course) =>
      course.title ||
      course.description ||
      course.link ||
      course.platform_name ||
      course.image_name ||
      course.course_name
    );

    res.setHeader("Cache-Control", "no-store");

    return res.status(200).json(filteredCourses);

  } catch (error) {
    console.error("Online Study API Error:", error);

    return res.status(500).json({
      error: error.message || "Failed to fetch resources",
    });
  }
}
