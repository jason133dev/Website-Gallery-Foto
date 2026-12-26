/**
 * ============================================================
 * OSIS WEB GALLERY — VERSION NOTIFICATION SYSTEM
 * ============================================================
 *
 * Description:
 * This script manages the notification displayed when a new
 * version of the OSIS Web Gallery is released.
 *
 * Core Responsibilities:
 * - Identify the current application version.
 * - Check whether the update notification has been acknowledged.
 * - Display the latest update information.
 * - Store the acknowledgment using localStorage.
 * - Prevent repeated notifications for the same version.
 * - Restore the system notification interface after dismissal.
 *
 * ============================================================
 */


// ============================================================
// 01. DOM ELEMENT INITIALIZATION
// ============================================================
// Retrieves the system notification elements from the DOM.
//
// These elements are used to display notification messages,
// update information, and user interaction controls.

let system = document.querySelector(`.system`);
let mainTextSystem = document.querySelector(`#main-text-system`);
let textSystem1 = document.querySelector(`#text-system1`);
let textSystem2 = document.querySelector(`#text-system2`);
let systemBtn = document.querySelector(`#system-button`);


// ============================================================
// 02. APPLICATION VERSION CONFIGURATION
// ============================================================
// Defines the current version of the OSIS Web Gallery.
//
// This value is also used to generate a version-specific
// localStorage key, allowing each application version
// to maintain its own notification acknowledgment state.

const currentVersion = `v3.0.0`;


// ============================================================
// 03. NOTIFICATION STATUS VALIDATION
// ============================================================
// Retrieves the notification acknowledgment status
// associated with the current application version.
//
// If the stored value is "true", the user has already
// acknowledged the update notification for this version.
//
// Otherwise, the update notification will be displayed.

const notificationIsClick = localStorage.getItem(
    `notificationIsClick${currentVersion}`
);

if (notificationIsClick === 'true') {

    // ========================================================
    // 04. PREVIOUSLY ACKNOWLEDGED NOTIFICATION
    // ========================================================
    // Keeps the notification interface hidden when the
    // current version has already been acknowledged.

    system.classList.add(`lightbox-hilang`);

} else {

    // ========================================================
    // 05. UPDATE NOTIFICATION INITIALIZATION
    // ========================================================
    // Displays the update notification after a short delay.
    //
    // Removes the reload event listener from the system button
    // before assigning the update notification content.
    //
    // The notification displays the current version and
    // a summary of the latest application improvements.

    setTimeout(() => {
        systemBtn.removeEventListener(`click`, reload);

        system.classList.remove(`lightbox-hilang`);

        mainTextSystem.innerHTML = `New Updates`;

        textSystem1.innerHTML = `${currentVersion}`;
        textSystem1.style.fontFamily = `montserrat-regular`;

        textSystem2.innerHTML = `Transitioning the API data storage system to IndexedDB and optimizing bandwidth`;

        systemBtn.innerHTML = `Ok`;
    }, 1000);


    // ========================================================
    // 06. NOTIFICATION ACKNOWLEDGMENT
    // ========================================================
    // Handles user interaction with the update notification.
    //
    // Once the button is clicked, the acknowledgment status
    // is stored in localStorage using a version-specific key.
    //
    // This prevents the same update notification from being
    // displayed again on subsequent visits.

    systemBtn.addEventListener(`click`, (e) => {
        const localStorageNotif = localStorage.setItem(
            `notificationIsClick${currentVersion}`,
            'true'
        );

        systemBtn.addEventListener(`click`, reload);

        system.classList.add(`lightbox-hilang`);


        // ====================================================
        // 07. NOTIFICATION INTERFACE RESET
        // ====================================================
        // Clears the update notification content after dismissal.
        //
        // Restores the default font style and reload button
        // label, allowing the system interface to be reused
        // for other notifications.

        setTimeout(() => {
            mainTextSystem.innerHTML = ``;
            textSystem1.innerHTML = ``;
            textSystem1.style.fontFamily = `montserrat-thin`;
            textSystem2.innerHTML = ``;
            systemBtn.innerHTML = `Muat Ulang`;
        }, 1000);
    });
}