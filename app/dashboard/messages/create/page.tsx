import { Metadata } from "next";
import { getChairmanStatus } from "@/lib/services/messages";
import MessageForm from "@/components/dashboard/messages/MessageForm";

export const metadata: Metadata = {
  title: "Create Leadership Message | Dashboard - NEUCC",
  description: "Publish a new chairperson or faculty advisor message for NEU Computer Club.",
};

export const dynamic = "force-dynamic";

export default async function CreateMessagePage() {
  const hasChairman = await getChairmanStatus();

  return (
    <div className="py-2">
      <MessageForm hasChairman={hasChairman} />
    </div>
  );
}
