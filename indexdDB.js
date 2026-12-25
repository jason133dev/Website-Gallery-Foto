const galleryDB = () => {
    return new Promise((resolve, reject) => {
        const req = window.indexedDB.open("galleryDB", 1);

        req.onupgradeneeded = (e) => {
            const db = e.target.result;

            if (!db.objectStoreNames.contains("dataGalleryCache")) {
                db.createObjectStore("dataGalleryCache", { keyPath: "page" });
            }

            if (!db.objectStoreNames.contains("dataGalleryCacheEvent1")) {
                db.createObjectStore("dataGalleryCacheEvent1", { keyPath: "page" });
            }

            if (!db.objectStoreNames.contains("dataGalleryCacheEvent2")) {
                db.createObjectStore("dataGalleryCacheEvent2", { keyPath: "page" });
            }

            if (!db.objectStoreNames.contains("dataGalleryCacheEvent3")) {
                db.createObjectStore("dataGalleryCacheEvent3", { keyPath: "page" });
            }
        };

        req.onsuccess = (e) => {
            resolve(e.target.result);
        };

        req.onerror = (e) => {
            reject(e.target.error);
        };
    });
};

export default { galleryDB };