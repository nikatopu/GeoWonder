import { notFound } from "next/navigation";

/**
 * None prerendered, but the route is static rather than dynamic: each unknown
 * path renders its 404 once and is then served from the cache, instead of a
 * full render for every hit from the scanners that probe for such paths.
 */
export function generateStaticParams() {
  return [];
}

/** Any deeper unknown path ends here, so the 404 below renders in the visitor's language. */
export default function CatchAll() {
  notFound();
}
