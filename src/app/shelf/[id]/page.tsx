import { CharacterProfile } from "@/components/CharacterProfile";
export default async function Character({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CharacterProfile id={id} />;
}
