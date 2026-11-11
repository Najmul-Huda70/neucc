import { redirect } from "next/navigation";

export default function CommitteesRedirect() {
  redirect("/committees/executive");
}
