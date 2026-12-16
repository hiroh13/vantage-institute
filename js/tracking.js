/* =========================================
   VANTAGE INSTITUTE
   ACTIVITY TRACKING SYSTEM v1.00
   ========================================= */


/* =========================================
   TRACKING HELPER
   ========================================= */

async function trackEvent(type, detail) {

    if (typeof sendActivityLog !== "function") {

        console.warn("TRACKING SERVICE UNAVAILABLE");

        return;

    }

    await sendActivityLog(type, detail);

}


/* =========================================
   PAGE TRACKING
   ========================================= */

async function trackPageVisit() {

    const pageTitle = document.title;

    const pagePath = window.location.pathname;

    await trackEvent(
        "PAGE_VISITED",
        pageTitle + " | " + pagePath
    );

}


/* =========================================
   INITIALIZATION
   ========================================= */

document.addEventListener("DOMContentLoaded", () => {

    trackPageVisit();

});