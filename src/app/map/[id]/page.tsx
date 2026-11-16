import { FriendRoom } from "@/components/FriendRoom";
export default async function Visit({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <FriendRoom id={id} />;
}
