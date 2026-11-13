import {
  Card,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { UseFormRegister, FieldErrors, UseFormWatch, UseFormSetValue } from "react-hook-form";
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
  setValue?: UseFormSetValue<EventFormData>;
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
  setValue,
  committeeLabel,
}: EventBasicInfoProps) {
  const shortDescriptionLen = watch("shortDescription")?.length || 0;
  const currentType = watch("type");
  const currentStatus = watch("status");

  return (
    <Card padding="lg" hoverEffect={false} className="space-y-5">
      <h2 className="text-base font-bold text-(--text-primary) border-b border-(--border-color) pb-3">
        1. Basic Details
      </h2>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="sm:col-span-2 text-xs font-semibold text-(--text-primary)">
          Event Title *
          <Input
            {...register("title")}
            placeholder="e.g. CSE Innovation Summit"
            className="mt-1"
          />
          {errors.title && (
            <span className="mt-1 block text-[11px] font-medium text-red-500">
              {errors.title.message}
            </span>
          )}
        </label>

        <label className="sm:col-span-2 text-xs font-semibold text-(--text-primary)">
          Short Description * <span className="font-normal text-(--text-muted)">({shortDescriptionLen}/200)</span>
          <Input
            {...register("shortDescription")}
            placeholder="A concise event summary"
            className="mt-1"
          />
          {errors.shortDescription && (
            <span className="mt-1 block text-[11px] font-medium text-red-500">
              {errors.shortDescription.message}
            </span>
          )}
        </label>

        <div className="space-y-1 text-xs font-semibold text-(--text-primary)">
          <span>Event Type *</span>
          <Select
            value={currentType}
            onValueChange={(val) =>
              setValue?.("type", val as EventFormData["type"], {
                shouldValidate: true,
              })
            }
          >
            <SelectTrigger className="w-full mt-1">
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              {eventTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1 text-xs font-semibold text-(--text-primary)">
          <span>Status *</span>
          <Select
            value={currentStatus}
            onValueChange={(val) =>
              setValue?.("status", val as EventFormData["status"], {
                shouldValidate: true,
              })
            }
          >
            <SelectTrigger className="w-full mt-1">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              {eventStatuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {status === "DRAFT" ? "Draft" : "Published"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <label className="text-xs font-semibold text-(--text-primary)">
          Start Date & Time *
          <Input
            type="datetime-local"
            {...register("startDate" as any)}
            className="mt-1 cursor-pointer"
          />
          {errors.startDate && (
            <span className="mt-1 block text-[11px] font-medium text-red-500">
              {errors.startDate.message}
            </span>
          )}
        </label>

        <label className="text-xs font-semibold text-(--text-primary)">
          End Date & Time
          <Input
            type="datetime-local"
            {...register("endDate" as any)}
            className="mt-1 cursor-pointer"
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