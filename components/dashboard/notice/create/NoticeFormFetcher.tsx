import { getActiveCommittees } from "@/lib/services/committees";
import NoticeForm from "./NoticeForm";
import { getSarokCategories } from "@/lib/services/sarok";

export default async function NoticeFormFetcher() {
  const [sarokResponse, activeCommittee] = await Promise.all([
    getSarokCategories(),
    getActiveCommittees(),
  ]);

  const categories = Array.isArray(sarokResponse)
    ? sarokResponse
    : (sarokResponse as any)?.data || [];

  const committeeMembers =
    activeCommittee && "posts" in activeCommittee
      ? activeCommittee.posts
          ?.filter((post) => post.status === "ACTIVE")
          .flatMap((post) =>
            post.user_posts.map((up) => ({
              userId: up.user.email,
              name: up.user.name,
              postTitle: post.postTitle,
              signature: up.user.signature || null,
            }))
          ) || []
      : [];

  // Safe Year Extraction
  const rawYear =
    activeCommittee && "year" in activeCommittee
      ? activeCommittee.year
      : null;

  const committeeYear = rawYear
    ? rawYear
    : new Date().getFullYear();

  return (
    <NoticeForm
      categories={categories}
      committeeMembers={committeeMembers}
      committeeYear={committeeYear}
    />
  );
}