import LandingPage, { landingMetadata } from "@/components/organisms/LandingPage";
import content from "@/content/landing/day-trips-from-tbilisi";

export const revalidate = 300;

export const metadata = landingMetadata(content);

export default function Page() {
  return <LandingPage content={content} />;
}
