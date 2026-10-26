import Card from "@/components/ui/card/Card";
import { UseFormRegister, FieldErrors, UseFormWatch } from "react-hook-form";
import { EventFormData } from "@/lib/validationSchema/eventForm";

type Committee = {
  committeeId: string;
  type: string;
  year: number;
  status?: string;
};

type EventBasicInfoProps = {
  register: UseFormRegister<EventFormData>;
  errors: FieldErrors<EventFormData>;
  watch: UseFormWatch<EventFormData>;
  event?: any;
  activeCommittee?: Committee | null;
  committeeLabel: string;
};

const eventTypes = ["WORKSHOP", "SEMINAR", "CONFERENCE", "CONTEST", "ELECTION", "OTHER"] as const;
const eventStatuses = ["DRAFT", "PUBLISHED"] as const;

export default function EventBasicInfo({
  register,
  errors,
  watch,
  committeeLabel,
}: EventBasicInfoProps) {
  const shortDescriptionLen = watch("shortDescription")?.length || 0;

  return (
    <Card padding="lg" hoverEffect={false} className="space-y-5">
      <h2 className="text-base font-bold text-(--text-primary) border-b border-(--border-color) pb-3">
        1. Basic Details
      </h2>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="sm:col-span-2 text-xs font-semibold text-(--text-primary)">
          Event Title *
          <input
            {...register("title")}
            placeholder="e.g. CSE Innovation Summit"
            className="mt-1 w-full rounded-md border border-(--border-color) bg-(--card-bg) px-3.5 py-2.5 text-xs text-(--text-primary) outline-none transition focus:border-(--btn-primary-bg)"
          />
          {errors.title && (
            <span className="mt-1 block text-[11px] font-medium text-red-500">
              {errors.title.message}
            </span>
          )}
        </label>

        <label className="sm:col-span-2 text-xs font-semibold text-(--text-primary)">
          Short Description * <span className="font-normal text-(--text-muted)">({shortDescriptionLen}/200)</span>
          <input
            {...register("shortDescription")}
            placeholder="A concise event summary"
            className="mt-1 w-full rounded-md border border-(--border-color) bg-(--card-bg) px-3.5 py-2.5 text-xs text-(--text-primary) outline-none transition focus:border-(--btn-primary-bg)"
          />
          {errors.shortDescription && (
            <span className="mt-1 block text-[11px] font-medium text-red-500">
              {errors.shortDescription.message}
            </span>
          )}
        </label>

        <label className="text-xs font-semibold text-(--text-primary)">
          Event Type *
          <select
            {...register("type")}
            className="mt-1 w-full rounded-md border border-(--border-color) bg-(--card-bg) px-3 py-2.5 text-xs text-(--text-primary) outline-none transition focus:border-(--btn-primary-bg) cursor-pointer"
          >
            {eventTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </label>

        <label className="text-xs font-semibold text-(--text-primary)">
          Status *
          <select
            {...register("status")}
            className="mt-1 w-full rounded-md border border-(--border-color) bg-(--card-bg) px-3 py-2.5 text-xs text-(--text-primary) outline-none transition focus:border-(--btn-primary-bg) cursor-pointer"
          >
            {eventStatuses.map((status) => (
              <option key={status} value={status}>
                {status === "DRAFT" ? "Draft" : "Published"}
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs font-semibold text-(--text-primary)">
          Start Date & Time *
          <input
            type="datetime-local"
            {...register("startDate" as any)}
            className="mt-1 w-full rounded-md border border-(--border-color) bg-(--card-bg) px-3 py-2.5 text-xs text-(--text-primary) outline-none transition focus:border-(--btn-primary-bg) cursor-pointer"
          />
          {errors.startDate && (
            <span className="mt-1 block text-[11px] font-medium text-red-500">
              {errors.startDate.message}
            </span>
          )}
        </label>

        <label className="text-xs font-semibold text-(--text-primary)">
          End Date & Time
          <input
            type="datetime-local"
            {...register("endDate" as any)}
            className="mt-1 w-full rounded-md border border-(--border-color) bg-(--card-bg) px-3 py-2.5 text-xs text-(--text-primary) outline-none transition focus:border-(--btn-primary-bg) cursor-pointer"
          />
          {errors.endDate && (
            <span className="mt-1 block text-[11px] font-medium text-red-500">
              {errors.endDate.message}
            </span>
          )}
        </label>

        <div className="sm:col-span-2 text-xs font-semibold text-(--text-primary)">
          <span className="block mb-1">Assigned Committee</span>
          <div className="w-full rounded-md border border-(--border-color) bg-(--card-hover)/30 px-3.5 py-2.5 text-xs font-bold text-(--text-primary)">
            {committeeLabel}
          </div>
          <input type="hidden" {...register("committeeId")} />
          {errors.committeeId && (
            <span className="mt-1 block text-[11px] font-medium text-red-500">
              {errors.committeeId.message}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}