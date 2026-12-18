const apiURL = "https://script.google.com/macros/s/AKfycbyANl0BHN6CfUuB_Ztk5hB9iX3mM72WVvcy_4y04g9m6eAVqUm72dRfSu3JN2GhXrmu/exec";

let halamanSekarang = 1;
let totalHalaman = 1;
let sedangLoad = false;
let lastUpdate = document.querySelector(`#last-updated`);
let timer24Jam = 24 * 60 * 60 * 1000;

// pengcetak sesuai logic backend di bawah
function renderKeGrid(data) {
    let skeletons = document.querySelectorAll('.skeleton');

    let column = document.querySelectorAll(`.column`);

    let sortir;
    const dataSementara = [[], [], [], []];

    data.forEach((item, index) => {
        const priority = index < 3 ? 'high' : 'low';

        let htmlMarkup = `
            <div class="koleksi-img">
                <img src="${item.url}" 
                     alt="${item.judul}" 
                     fetchpriority="${priority}"
                     data-judul="${item.judul}"
                     data-tanggal="${item.tanggal}" 
                     data-download="${item.url_download}"                      
                     class="klikOn">
                <p>${item.judul} <br>
                    <span class="date">${item.tanggal}</span>
                </p>
            </div>
        `;

        if (window.innerWidth < 768) {
            sortir = index % 2;
        } else {
            sortir = index % 4;
        }

        dataSementara[sortir].push(htmlMarkup);
    });

    skeletons.forEach(skel => skel.remove());

    dataSementara.forEach((item, index) => {
        column[index].insertAdjacentHTML('beforeend', item.join(''));
    });

    // Last updated
    let tanggalTerakhir = data[0].tanggal;

    let pengubahTanggal = (tanggalTerakhir) => {
        let tanggalPisah = tanggalTerakhir.toLowerCase().split(" ");
        let tanggal = tanggalPisah[0];
        let bulan = tanggalPisah[1];
        let tahun = tanggalPisah[2];

        let bulanIndo = {
            januari: "01",
            februari: "02",
            maret: "03",
            april: "04",
            mei: "05",
            juni: "06",
            juli: "07",
            agustus: "08",
            september: "09",
            oktober: "10",
            november: "11",
            desember: "12"
        };

        return `${tanggal}/${bulanIndo[bulan]}/${tahun}`;
    }

    if (window.innerWidth < 768) {
        lastUpdate.innerHTML = `Last Updated: <br>${pengubahTanggal(tanggalTerakhir)}`;
    } else {
        lastUpdate.innerHTML = `Last Updated: ${pengubahTanggal(tanggalTerakhir)}`;
    }
}

// -----------------------------------------------------------------------------------------

let system = document.querySelector(`.system`);
let mainTextSystem = document.querySelector(`#main-text-system`);
let textSystem1 = document.querySelector(`#text-system1`);
let textSystem2 = document.querySelector(`#text-system2`);

// awal load
function muatData(page) {
    if (sedangLoad) return;
    sedangLoad = true;

    // local storage
    let dataLocalApi = localStorage.getItem(`page-${page}`);

    if (dataLocalApi) {
        // ambil data yang sudah disimpan dengan key
        let konversiData = JSON.parse(dataLocalApi);

        // cek sudah lewat 24 jam atau belum
        if (Date.now() < konversiData.timer) {
            // ambil data total halaman dari data yang sudah disimpan
            totalHalaman = konversiData.dataApi.totalHalaman;

            renderKeGrid(konversiData.dataApi.data);
            sedangLoad = false;

            // ditulis ulang lagi karena if yang di window.panggilData bersifat local
            if (halamanSekarang < totalHalaman) {
                sentinels.forEach((item) => {
                    observer.observe(item);
                });
            } else {
                sentinels.forEach((item) => {
                    observer.unobserve(item);
                });
            }
        } else {
            // reset jika sudah lebih dari 24 jam
            localStorage.removeItem(`page-${page}`);

            // panggil yang baru karena sudah lewat 24 jam
            const script = document.createElement('script');
            script.src = `${apiURL}?page=${page}`;
            document.body.appendChild(script);
        }
    } else {
        // jika tidak ada di local storage, maka ambil data dari API
        const script = document.createElement('script');
        script.src = `${apiURL}?page=${page}`;
        script.onerror = () => {
            system.classList.remove(`lightbox-hilang`);
            mainTextSystem.innerHTML = `Koneksi Internet Anda Terputus`;
            textSystem1.innerHTML = `Pastikan WiFi atau data seluler Anda aktif.`;
            textSystem2.innerHTML = `Eror code: Offline`;
        };
        document.body.appendChild(script);
    }
}

// Panggil data dari API yang digenerate oleh muatData bagian else
// karena tidak ada di local storage
window.panggilData = (responseApi) => {
    try {
        totalHalaman = responseApi.totalHalaman;

        let dataGabungan = {
            timer: Date.now() + timer24Jam,
            dataApi: responseApi
        };
        localStorage.setItem(`page-${halamanSekarang}`, JSON.stringify(dataGabungan));

        renderKeGrid(responseApi.data);
        sedangLoad = false;

        if (halamanSekarang < totalHalaman) {
            sentinels.forEach((item) => {
                observer.observe(item);
            });
        } else {
            sentinels.forEach((item) => {
                observer.unobserve(item);
            });
        }
    } catch (error) {
        console.error("Gagal memproses data:", error);
        sedangLoad = false;
    }
};

// sentinel
const sentinels = document.querySelectorAll('.sentinels');

function createSkeleton(n) {
    let column = document.querySelectorAll(`.column`);

    for (let i = 0; i < n; i++) {
        let sortir;
        if (window.innerWidth < 768) {
            sortir = i % 2;
        } else {
            sortir = i % 4;
        }

        let createSkeleton = document.createElement(`div`);
        createSkeleton.className = `skeleton loading-asset`;

        column[sortir].appendChild(createSkeleton);
    }
}

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !sedangLoad) {
            halamanSekarang++;

            sentinels.forEach((item) => {
                observer.unobserve(item);
            });

            // generate skeleton
            createSkeleton(18);

            // load halaman selanjutnya
            muatData(halamanSekarang);
        }
    });
}, {
    rootMargin: '0px 0px 500px 0px'
});

// pemicu awal load
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        muatData(1);
    }, 1000);
});