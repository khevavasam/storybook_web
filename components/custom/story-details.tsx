export async function StoryDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <p className="break-all text-muted-foreground">Story ID: {id}</p>;
}
