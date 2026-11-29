



import db from "../lib/db.js";

export function toPublicSolution(solution) {
  if (!solution) return solution;
  const data = { ...solution };
  if ("pdf_url" in data) data.has_preview = Boolean(data.pdf_url);
  delete data.pdf_url;
  delete data.preview_blob_name;
  return data;
}

export async function isSolutionPdfBlob(blobName, premiumOnly = false) {
  const sql = premiumOnly
    ? "SELECT 1 FROM solutions WHERE pdf_url = ? AND is_premium <> 0 LIMIT 1"
    : "SELECT 1 FROM solutions WHERE pdf_url = ? LIMIT 1";
  const [rows] = await db.execute(sql, [blobName]);
  return rows.length > 0;
}

export async function getSolutions() {
  const [rows] = await db.query(`
    SELECT
      solutions.*,
      subjects.name              AS subject_name,
      subjects.semester_id       AS semester_id,
      semesters.semester_number  AS semester_number,
      semesters.branch_id        AS branch_id,
      branch.name                AS branch_name,
      branch.degree_id           AS degree_id,
      degrees.name               AS degree_name
    FROM solutions
    JOIN subjects  ON solutions.subject_id = subjects.id
    JOIN semesters ON subjects.semester_id = semesters.id
    JOIN branch    ON semesters.branch_id  = branch.id
    JOIN degrees   ON branch.degree_id     = degrees.id
    ORDER BY solutions.id DESC
  `);
  return rows;
}

export async function addSolution(
  subject_id,
  title,
  solution_type,
  pdf_url,
  description,
  is_premium,
  price,
  preview_blob_name = null,
  thumbnail_blob_name = null,
  youtube_url = null          // ← NEW
) {
  const [result] = await db.query(
    `
    INSERT INTO solutions
    (subject_id, title, solution_type, pdf_url, description, is_premium, price, preview_blob_name, thumbnail_blob_name, youtube_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [subject_id, title, solution_type, pdf_url, description, is_premium, price, preview_blob_name, thumbnail_blob_name, youtube_url]
  );
  return result;
}

export async function updateSolution(
  id,
  subject_id,
  title,
  solution_type,
  pdf_url,
  description,
  is_premium,
  price,
  preview_blob_name = null,
  thumbnail_blob_name = null,
  youtube_url = null          // ← NEW
) {
  const [result] = await db.query(
    `
    UPDATE solutions
    SET subject_id = ?, title = ?, solution_type = ?, pdf_url = ?,
        description = ?, is_premium = ?, price = ?, preview_blob_name = ?,
        thumbnail_blob_name = ?, youtube_url = ?
    WHERE id = ?
    `,
    [subject_id, title, solution_type, pdf_url, description, is_premium, price, preview_blob_name, thumbnail_blob_name, youtube_url, id]
  );
  return result;
}

export async function deleteSolution(id) {
  const [result] = await db.query(
    "DELETE FROM solutions WHERE id = ?",
    [id]
  );
  return result;
}

export async function getSolutionsBySubject(subjectId) {
  const [rows] = await db.query(
    `
    SELECT solutions.*, subjects.name AS subject_name
    FROM solutions
    JOIN subjects ON solutions.subject_id = subjects.id
    WHERE solutions.subject_id = ?
    ORDER BY solutions.id DESC
    `,
    [subjectId]
  );
  return rows;
}

// export async function getSolutionById(id) {
//   const [rows] = await db.query(
//     `
//     SELECT solutions.*, subjects.name AS subject_name
//     FROM solutions
//     JOIN subjects ON solutions.subject_id = subjects.id
//     WHERE solutions.id = ?
//     `,
//     [id]
//   );
//   return rows[0];
// }


export async function getSolutionById(id) {
  const numericId = parseInt(id, 10);
  if (isNaN(numericId)) return null;

  const [rows] = await db.query(
    `SELECT 
      solutions.*,
      subjects.name             AS subject_name,
      semesters.semester_number AS semester_number,
      branch.name               AS branch_name,
      degrees.name              AS degree_name
    FROM solutions
    JOIN subjects  ON solutions.subject_id = subjects.id
    JOIN semesters ON subjects.semester_id = semesters.id
    JOIN branch    ON semesters.branch_id  = branch.id
    JOIN degrees   ON branch.degree_id     = degrees.id
    WHERE solutions.id = ?`,
    [numericId]
  );
  return rows[0] || null;
}



// export async function searchSolutions(query) {
//   if (!query || query.trim().length < 2) return [];

//   const searchTerm = query.trim();

//   const [rows] = await db.query(
//     `
//     SELECT
//       solutions.id,
//       solutions.title,
//       solutions.description,
//       solutions.thumbnail_blob_name,
//       solutions.solution_type,
//       subjects.name AS subject_name,
//       MATCH(solutions.title, solutions.description) AGAINST (? IN NATURAL LANGUAGE MODE) AS relevance
//     FROM solutions
//     JOIN subjects ON solutions.subject_id = subjects.id
//     WHERE MATCH(solutions.title, solutions.description) AGAINST (? IN NATURAL LANGUAGE MODE)
//        OR solutions.title LIKE ?
//     ORDER BY relevance DESC
//     LIMIT 8
//     `,
//     [searchTerm, searchTerm, `%${searchTerm}%`]
//   );
//   return rows;
// }



export async function searchSolutions(query) {
  if (!query || query.trim().length < 1) return [];

  const term = query.trim();
  const likeTerm = `%${term}%`;

  const [rows] = await db.query(
    `
    SELECT
      solutions.id,
      solutions.title,
      solutions.description,
      solutions.thumbnail_blob_name,
      solutions.solution_type,
      subjects.name              AS subject_name,
      semesters.semester_number  AS semester_number,
      branch.name                AS branch_name,
      degrees.name               AS degree_name,
      (
        (CASE WHEN solutions.title       LIKE ? THEN 5 ELSE 0 END) +
        (CASE WHEN subjects.name         LIKE ? THEN 3 ELSE 0 END) +
        (CASE WHEN solutions.description LIKE ? THEN 2 ELSE 0 END) +
        (CASE WHEN branch.name           LIKE ? THEN 2 ELSE 0 END) +
        (CASE WHEN degrees.name          LIKE ? THEN 1 ELSE 0 END) +
        (CASE WHEN solutions.solution_type LIKE ? THEN 1 ELSE 0 END)
      ) AS relevance
    FROM solutions
    JOIN subjects  ON solutions.subject_id = subjects.id
    JOIN semesters ON subjects.semester_id = semesters.id
    JOIN branch    ON semesters.branch_id  = branch.id
    JOIN degrees   ON branch.degree_id     = degrees.id
    WHERE
      solutions.title         LIKE ? OR
      solutions.description   LIKE ? OR
      subjects.name           LIKE ? OR
      branch.name              LIKE ? OR
      degrees.name             LIKE ? OR
      solutions.solution_type LIKE ? OR
      CAST(semesters.semester_number AS CHAR) LIKE ?
    ORDER BY relevance DESC, solutions.id DESC
    LIMIT 10
    `,
    [
      likeTerm, likeTerm, likeTerm, likeTerm, likeTerm, likeTerm, // relevance scoring (6)
      likeTerm, likeTerm, likeTerm, likeTerm, likeTerm, likeTerm, likeTerm, // WHERE clause (7)
    ]
  );
  return rows;
}
