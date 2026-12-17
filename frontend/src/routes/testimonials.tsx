import { createFileRoute } from "@tanstack/react-router";
import { TestimonialsPage } from "@/components/site/content";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/testimonials")({
  head: () => pageHead("Customer Feedback", "Share your experience with Lakshmi Durga Interiors."),
  component: Page,
});
function Page() {
  return <TestimonialsPage />;
}
