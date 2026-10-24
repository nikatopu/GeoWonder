import LandingPage, { landingMetadata } from "@/components/organisms/LandingPage";
import content from "@/content/landing/private-tour-guide-tbilisi";

export const revalidate = 300;

export const metadata = landingMetadata(content);

export default function Page() {
  return <LandingPage content={content} />;
}
