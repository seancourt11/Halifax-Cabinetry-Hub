import { Outlet, createFileRoute } from "@tanstack/react-router";

/**
 * Layout only, so /holiday-certificates/rules can render beside the landing page.
 * Do not add either path to the header or footer.
 */
export const Route = createFileRoute("/holiday-certificates")({
  component: HolidayCertificateLayout,
});

function HolidayCertificateLayout() {
  return <Outlet />;
}
