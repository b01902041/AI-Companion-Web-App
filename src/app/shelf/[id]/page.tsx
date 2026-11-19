import { CharacterProfile } from "@/components/CharacterProfile";
export default async function Character({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; from?: string }>;
}) {
  const { id } = await params;
  const { tab, from } = await searchParams;
  return (
    <CharacterProfile
      key={`${id}-${tab || "profile"}`}
      id={id}
      initialTab={tab}
      returnTo={from === "home" ? "/" : "/shelf"}
    />
  );
}
