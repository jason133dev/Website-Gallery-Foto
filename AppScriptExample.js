function doGet(e) {
  const folderId = "1FF5dbdUdc3c4Qk_EhERYrekGRMyXpTh3";

  // download proxy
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

  const page = parseInt(e.parameter.page) || 1;
  const perPage = 18;
  const skip = (page - 1) * perPage;

  const folder = DriveApp.getFolderById(folderId);
  const files = folder.getFiles();
  const results = [];

  const bulanIndo = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  let semua = [];
  while (files.hasNext()) {
    const file = files.next();
    if (file.getMimeType().includes("image")) {
      semua.push(file);
    }
  }

  // event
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


  const dipotong = semua.slice(skip, skip + perPage);
  const totalHalaman = Math.ceil(semua.length / perPage);

  dipotong.forEach(file => {
    const rawDate = file.getDateCreated();
    const tanggal = rawDate.getDate();
    const bulan = bulanIndo[rawDate.getMonth()];
    const tahun = rawDate.getFullYear();
    const formattedDate = `${tanggal} ${bulan} ${tahun}`;
    const fileId = file.getId();
    const linkThumbnail = `https://lh3.googleusercontent.com/d/${fileId}=w600`;
    const scriptUrl = ScriptApp.getService().getUrl();

    results.push({
      url: linkThumbnail,
      url_download: `${scriptUrl}?action=download&id=${fileId}`,
      id: fileId,
      judul: file.getName().split('.')[0],
      tanggal: formattedDate
    });
  });

  const output = {
    data: results,
    page: page,
    totalHalaman: totalHalaman,
    jumlahPhoto: jumlahKategori
  };

  const outputOutput = `panggilData(${JSON.stringify(output)})`;
  return ContentService.createTextOutput(outputOutput)
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}