/**
 * ============================================================
 * OSIS WEB GALLERY — BACKEND API
 * ============================================================
 *
 * Platform : Google Apps Script
 * Database : Google Drive
 *
 * Description:
 * This script handles incoming GET requests from the frontend
 * and retrieves image metadata from Google Drive.
 *
 * Core Responsibilities:
 * - Retrieve image files from Google Drive.
 * - Filter images based on event categories.
 * - Implement server-side pagination.
 * - Generate thumbnail and download URLs.
 * - Provide a download proxy using Base64 encoding.
 * - Return gallery data through a JSONP-style response.
 *
 * ============================================================
 */

function doGet(e) {

  // ==========================================================
  // 01. SERVER CONFIGURATION
  // ==========================================================
  // Defines the Google Drive folder used as the primary
  // storage location for gallery images.

  const folderId = "1FF5dbdUdc3c4Qk_EhERYrekGRMyXpTh3";


  // ==========================================================
  // 02. DOWNLOAD PROXY
  // ==========================================================
  // Handles requests containing the "download" action and
  // a valid file ID.
  //
  // The original file is retrieved from Google Drive,
  // converted into a Blob, and encoded into Base64.
  //
  // The response contains the encoded file, its MIME type,
  // and its original filename in JSON format.

  if (e.parameter.action === "download" && e.parameter.id) {
    const file = DriveApp.getFileById(e.parameter.id);
    const blob = file.getBlob();
    const base64 = Utilities.base64Encode(blob.getBytes());

    return ContentService.createTextOutput(JSON.stringify({
      base64: base64,
      mime: blob.getContentType(),
      nama: file.getName()
    })).setMimeType(ContentService.MimeType.JSON);
  }


  // ==========================================================
  // 03. PAGINATION CONFIGURATION
  // ==========================================================
  // Reads the requested page from the URL parameters.
  // Defaults to page 1 when the parameter is unavailable.
  //
  // Each page contains a maximum of 18 images.
  // The skip value determines the starting position
  // within the collected image array.

  const page = parseInt(e.parameter.page) || 1;
  const perPage = 18;
  const skip = (page - 1) * perPage;


  // ==========================================================
  // 04. GOOGLE DRIVE ACCESS
  // ==========================================================
  // Opens the configured Google Drive folder and retrieves
  // an iterator containing its files.
  //
  // The results array stores the processed image metadata
  // that will later be returned to the frontend.

  const folder = DriveApp.getFolderById(folderId);
  const files = folder.getFiles();
  const results = [];


  // ==========================================================
  // 05. DATE LOCALIZATION
  // ==========================================================
  // Defines Indonesian month names used to format
  // the creation date of each image.

  const bulanIndo = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November",
    "Desember"
  ];


  // ==========================================================
  // 06. IMAGE COLLECTION
  // ==========================================================
  // Iterates through all files in the configured folder.
  //
  // Only files whose MIME type contains "image" are added
  // to the collection.
  //
  // This ensures that non-image files are excluded from
  // the gallery processing stage.

  let semua = [];

  while (files.hasNext()) {
    const file = files.next();

    if (file.getMimeType().includes("image")) {
      semua.push(file);
    }
  }


  // ==========================================================
  // 07. EVENT CATEGORY FILTERING
  // ==========================================================
  // Reads the optional category parameter from the request.
  //
  // Supported event categories:
  // - MPLS
  // - NSKR
  // - POR
  //
  // When a supported category is requested, images are
  // filtered by matching the lowercase filename against
  // the corresponding event keyword.
  //
  // The jumlahKategori variable stores the total number
  // of images belonging to the selected event.
  //
  // When no category is provided, the complete image
  // collection remains available.

  const kategori = e.parameter.kategori;
  let jumlahKategori;

  if (kategori === "mpls") {
    semua = semua.filter(file => {
      return file.getName().toLowerCase().includes("mpls");
    });

    jumlahKategori = semua.length;
  }

  if (kategori === "nskr") {
    semua = semua.filter(file => {
      return file.getName().toLowerCase().includes("nskr");
    });

    jumlahKategori = semua.length;
  }

  if (kategori === "por") {
    semua = semua.filter(file => {
      return file.getName().toLowerCase().includes("por");
    });

    jumlahKategori = semua.length;
  }


  // ==========================================================
  // 08. SERVER-SIDE PAGINATION
  // ==========================================================
  // Extracts only the images required for the requested page.
  //
  // The slice method limits the number of processed images
  // to the configured page size.
  //
  // The total number of pages is calculated by dividing
  // the image count by the number of images per page.

  const dipotong = semua.slice(skip, skip + perPage);
  const totalHalaman = Math.ceil(semua.length / perPage);


  // ==========================================================
  // 09. IMAGE METADATA PROCESSING
  // ==========================================================
  // Processes each image included in the current page.
  //
  // For every image, the following operations are performed:
  // - Retrieve and format the creation date.
  // - Retrieve the Google Drive file ID.
  // - Generate a thumbnail URL.
  // - Generate an original file download URL.
  // - Extract the image title from its filename.
  //
  // The processed metadata is stored in the results array.

  dipotong.forEach(file => {
    const rawDate = file.getDateCreated();

    const tanggal = rawDate.getDate();
    const bulan = bulanIndo[rawDate.getMonth()];
    const tahun = rawDate.getFullYear();

    const formattedDate = `${tanggal} ${bulan} ${tahun}`;

    const fileId = file.getId();

    const linkThumbnail =
      `https://lh3.googleusercontent.com/d/${fileId}=w600`;

    const scriptUrl = ScriptApp.getService().getUrl();

    results.push({
      url: linkThumbnail,
      url_download: `${scriptUrl}?action=download&id=${fileId}`,
      id: fileId,
      judul: file.getName().split('.')[0],
      tanggal: formattedDate
    });
  });


  // ==========================================================
  // 10. RESPONSE OBJECT
  // ==========================================================
  // Combines the processed image metadata and pagination
  // information into a single response object.
  //
  // Response properties:
  // - data          : Image metadata for the current page.
  // - page          : Current page number.
  // - totalHalaman  : Total available pages.
  // - jumlahPhoto   : Total images in the selected category.

  const output = {
    data: results,
    page: page,
    totalHalaman: totalHalaman,
    jumlahPhoto: jumlahKategori
  };


  // ==========================================================
  // 11. JSONP-STYLE RESPONSE DELIVERY
  // ==========================================================
  // Serializes the response object into JSON and wraps it
  // inside the panggilData() callback function.
  //
  // This allows the frontend to dynamically load the API
  // using an HTML script element instead of a standard
  // Fetch or XMLHttpRequest request.
  //
  // The generated response is returned as JavaScript.

  const outputOutput = `panggilData(${JSON.stringify(output)})`;

  return ContentService.createTextOutput(outputOutput)
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}