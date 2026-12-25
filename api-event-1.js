const apiURL = "https://script.google.com/macros/s/AKfycbyANl0BHN6CfUuB_Ztk5hB9iX3mM72WVvcy_4y04g9m6eAVqUm72dRfSu3JN2GhXrmu/exec";

// asset
let main2 = document.querySelector(`.main2`);

let halamanSekarang = 1;
let totalHalaman = 1;
let sedangLoad = false;
let timer24Jam = 24 * 60 * 60 * 1000;

function renderKeGrid(data) {
    let skeletons = document.querySelectorAll('.skeleton');

    let column = document.querySelectorAll(`.column`);

    let sortir;
    const dataSementara = [[], [], [], []];

    data.forEach((item, index) => {
        const priority = index < 3 ? 'high' : 'low';
        const loading = index < 3 ? 'eager' : 'lazy';

        let htmlMarkup = `
            <div class="koleksi-img">
                <img src="${item.url}" 
                     alt="${item.judul}" 
                     loading="${loading}"
                     decoding="async"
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
}

// -----------------------------------------------------------------------------------------

let system = document.querySelector(`.system`);
let mainTextSystem = document.querySelector(`#main-text-system`);
let textSystem1 = document.querySelector(`#text-system1`);
let textSystem2 = document.querySelector(`#text-system2`);

// -----------------------------------------------------------------------------------------

const createTransaction = (db, object, mode) => {
    const transaction = db.transaction(object, mode);
    const store = transaction.objectStore(object);

    transaction.onerror = (e) => {
        console.log(e.target.error);
    };

    return store;
};

// -----------------------------------------------------------------------------------------

import database from './indexdDB.js';

const putGalleryDB = async (page, responseApi) => {
    try {
        const db = await database.galleryDB();
        const store = createTransaction(db, "dataGalleryCacheEvent1", "readwrite");

        store.put({
            page: page,
            dataGabungan: responseApi
        });
    } catch (error) {
        throw error;
    }
};

const getGalleryDB = async (page) => {
    try {
        const db = await database.galleryDB();
        const store = createTransaction(db, "dataGalleryCacheEvent1", "readonly");

        return new Promise((resolve, reject) => {
            const req = store.get(page);

            req.onsuccess = (e) => {
                resolve(e.target.result);
            };

            req.onerror = (e) => {
                reject(e.target.error);
            };
        });
    } catch (error) {
        throw error;
    }
};

const deleteGalleryDB = async (page) => {
    try {
        const db = await database.galleryDB();
        const store = createTransaction(db, "dataGalleryCacheEvent1", "readwrite");

        store.delete(page);
    } catch (error) {
        throw error;
    }
};

// -----------------------------------------------------------------------------------------

const muatData = async (page) => {
    if (sedangLoad) return;
    sedangLoad = true;

    try {
        const cache = await getGalleryDB(page);

        if (cache) {
            const data = cache.dataGabungan;
            if (Date.now() < data.timer) {
                totalHalaman = data.dataApi.totalHalaman;

                renderKeGrid(data.dataApi.data);
                sedangLoad = false;

                main2.innerHTML = `${data.dataApi.jumlahPhoto} Photo`;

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
                await deleteGalleryDB(page);

                const script = document.createElement('script');
                script.src = `${apiURL}?page=${page}&kategori=mpls`;
                script.onerror = () => {
                    system.classList.remove(`lightbox-hilang`);
                    mainTextSystem.innerHTML = `Koneksi Internet Anda Terputus`;
                    textSystem1.innerHTML = `Pastikan WiFi atau data seluler Anda aktif.`;
                    textSystem2.innerHTML = `Eror code: Offline`;
                    sedangLoad = false;
                };
                document.body.appendChild(script);
            }
        } else {
            const script = document.createElement('script');
            script.src = `${apiURL}?page=${page}&kategori=mpls`;
            script.onerror = () => {
                system.classList.remove(`lightbox-hilang`);
                mainTextSystem.innerHTML = `Koneksi Internet Anda Terputus`;
                textSystem1.innerHTML = `Pastikan WiFi atau data seluler Anda aktif.`;
                textSystem2.innerHTML = `Eror code: Offline`;
                sedangLoad = false;
            };
            document.body.appendChild(script);
        }
    } catch (error) {
        console.log(error);
        sedangLoad = false;
    }
};

window.panggilData = (responseApi) => {
    try {
        totalHalaman = responseApi.totalHalaman;

        let dataGabungan = {
            timer: Date.now() + timer24Jam,
            dataApi: responseApi
        };
        renderKeGrid(responseApi.data);
        main2.innerHTML = `${responseApi.jumlahPhoto} Photo`;

        putGalleryDB(halamanSekarang, dataGabungan);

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

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        muatData(1);
    }, 1000);
});
