import type { LandingPageContent } from "@/lib/landing";
import privateTourGuideTbilisi from "./private-tour-guide-tbilisi";
import privateDriverGeorgia from "./private-driver-georgia";
import tbilisiAirportTransfer from "./tbilisi-airport-transfer";
import dayTripsFromTbilisi from "./day-trips-from-tbilisi";
import toursFromBatumi from "./tours-from-batumi";
import toursFromKutaisi from "./tours-from-kutaisi";
import georgiaWineTours from "./georgia-wine-tours";
import georgiaItinerary5Days from "./georgia-itinerary-5-days";
import georgiaItinerary7Days from "./georgia-itinerary-7-days";
import georgiaItinerary10Days from "./georgia-itinerary-10-days";
import ruHome from "./ru";
import ruGuide from "./ru/gid-v-tbilisi";
import ruDriver from "./ru/voditel-v-gruzii";
import ruTransfer from "./ru/transfer-aeroport-tbilisi";
import ruDayTrips from "./ru/ekskursii-iz-tbilisi";

/** English service pages — feed the sitemap and llms.txt (the footer keeps its own list). */
export const landingPages: LandingPageContent[] = [
  privateTourGuideTbilisi,
  privateDriverGeorgia,
  tbilisiAirportTransfer,
  dayTripsFromTbilisi,
  toursFromBatumi,
  toursFromKutaisi,
  georgiaWineTours,
];

/** Day-by-day route suggestions. */
export const itineraryPages: LandingPageContent[] = [
  georgiaItinerary5Days,
  georgiaItinerary7Days,
  georgiaItinerary10Days,
];

/** Russian pages under /ru; their English pairs are in lib/i18n.ts TRANSLATIONS. */
export const russianPages: LandingPageContent[] = [
  ruHome,
  ruGuide,
  ruDriver,
  ruTransfer,
  ruDayTrips,
];
