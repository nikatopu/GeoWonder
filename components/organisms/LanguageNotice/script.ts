/**
 * Kept out of the client component so the server layout can inline it: a
 * "use client" module's exports reach server code as references, not values.
 */
export const LANGUAGE_NOTICE_KEY = "geowonder-language-notice";

/** Runs in <head> before paint, so a notice closed earlier never flashes. */
export const LANGUAGE_NOTICE_SCRIPT = `try{if(localStorage.getItem("${LANGUAGE_NOTICE_KEY}")==="closed")document.documentElement.classList.add("language-notice-closed")}catch(e){}`;
