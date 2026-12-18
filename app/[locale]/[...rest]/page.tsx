import { notFound } from "next/navigation";

/** Any deeper unknown path ends here, so the 404 below renders in the visitor's language. */
export default function CatchAll() {
  notFound();
}
