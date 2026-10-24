import type { LandingPageContent } from "@/lib/landing";
import privateTourGuideTbilisi from "./private-tour-guide-tbilisi";
import privateDriverGeorgia from "./private-driver-georgia";
import tbilisiAirportTransfer from "./tbilisi-airport-transfer";
import dayTripsFromTbilisi from "./day-trips-from-tbilisi";
import toursFromBatumi from "./tours-from-batumi";
import toursFromKutaisi from "./tours-from-kutaisi";
import georgiaWineTours from "./georgia-wine-tours";

/** Every landing page — feeds the sitemap, footer and llms.txt. */
export const landingPages: LandingPageContent[] = [
  privateTourGuideTbilisi,
  privateDriverGeorgia,
  tbilisiAirportTransfer,
  dayTripsFromTbilisi,
  toursFromBatumi,
  toursFromKutaisi,
  georgiaWineTours,
];
