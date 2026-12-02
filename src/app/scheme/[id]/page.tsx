import { SchemeEditor } from "@/components/SchemeEditor";
export const dynamic = "force-dynamic";
export default async function SchemePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ token?: string }> }) {
  const { id } = await params;
  const { token } = await searchParams;
  return <SchemeEditor schemeId={id} accessToken={token || ""} />;
}
