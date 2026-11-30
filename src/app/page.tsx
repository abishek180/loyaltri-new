import { redirect } from "next/navigation";

// The proxy normally redirects "/" by region. This is a safe fallback.
export default function Root() {
  redirect("/in");
}
