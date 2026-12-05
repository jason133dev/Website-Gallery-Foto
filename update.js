// asset
let system = document.querySelector(`.system`);
let mainTextSystem = document.querySelector(`#main-text-system`);
let textSystem1 = document.querySelector(`#text-system1`);
let textSystem2 = document.querySelector(`#text-system2`);
let systemBtn = document.querySelector(`#system-button`);

// global variabel
const currentVersion = `v2.0.0`

// nontification check
const notificationIsClick = localStorage.getItem(`notificationIsClick${currentVersion}`);
if (notificationIsClick === 'true') {
    system.classList.add(`lightbox-hilang`);
} else {
    setTimeout(() => {
        systemBtn.removeEventListener(`click`, reload);
        system.classList.remove(`lightbox-hilang`);
        mainTextSystem.innerHTML = `New Updates`;
        textSystem1.innerHTML = `${currentVersion}`;
        textSystem1.style.fontFamily = `montserrat-regular`;
        textSystem2.innerHTML = `Perbaikan sistem infinite scroll, render data, dan optimalisasi peformance. <br>Maaf selama ini scrollnya nyebelin :)`;
        systemBtn.innerHTML = `Ok`;
    }, 1000);

    systemBtn.addEventListener(`click`, (e) => {
        const localStorageNotif = localStorage.setItem(`notificationIsClick${currentVersion}`, 'true');

        systemBtn.addEventListener(`click`, reload);

        system.classList.add(`lightbox-hilang`);
        setTimeout(() => {
            mainTextSystem.innerHTML = ``;
            textSystem1.innerHTML = ``;
            textSystem1.style.fontFamily = `montserrat-thin`;
            textSystem2.innerHTML = ``;
            systemBtn.innerHTML = `Muat Ulang`;
        }, 1000);
    });
}