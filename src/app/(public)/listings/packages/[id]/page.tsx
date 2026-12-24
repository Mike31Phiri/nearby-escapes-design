import { notFound } from "next/navigation";
import { fetchPackageById } from "@/lib/api/discovery-packages";
import { mockPackages } from "@/lib/mock-data";
import { PackageDetailPage } from "@/components/guest/listings/PackageDetailPage";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const pkg = (await fetchPackageById(id)) || mockPackages.find((p) => p.id === id);
  if (!pkg) return { title: "Package not found" };
  return {
    title: `${pkg.name} — Nearby Escapes`,
    description: `Book the ${pkg.name} package in ${pkg.location}, Zambia.`,
  };
}

export default async function ListingsPackageRoute({ params }: Props) {
  const { id } = await params;

  // Public read route: GET /packages/:idOrSlug. Falls back to local demo data.
  const livePackage = await fetchPackageById(id);
  const mockPackage = mockPackages.find((p) => p.id === id);
  const packageItem: any = livePackage || mockPackage;

  if (!packageItem) notFound();

  return <PackageDetailPage packageItem={packageItem} backHref="/packages" />;
}
