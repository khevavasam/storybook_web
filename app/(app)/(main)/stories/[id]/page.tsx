import { Suspense } from "react";
import { PageHeading } from "@/components/custom/page-heading";
import { StoryDetails } from "@/components/custom/story-details";

export default function StoryPage({ params }: PageProps<"/stories/[id]">) {
  return (
    <>
      <PageHeading>Story</PageHeading>
      <Suspense fallback={<p role="status">Loading story…</p>}>
        <StoryDetails params={params} />
      </Suspense>
    </>
  );
}
