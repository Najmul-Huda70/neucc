import { redirect } from "next/navigation";

export default function DashboardCommitteesRedirect() {
  redirect("/dashboard/committees/executive");
}