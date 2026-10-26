import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { UseFormRegister, FieldErrors, UseFormWatch } from "react-hook-form";
import { EventFormData } from "@/lib/validationSchema/eventForm";
import Card from "@/components/ui/card/Card";
import Button from "@/components/ui/Button";

type EventMarkdownEditorProps = {
  register: UseFormRegister<EventFormData>;
  errors: FieldErrors<EventFormData>;
  watch: UseFormWatch<EventFormData>;
  markdownView: "write" | "preview";
  setMarkdownView: (view: "write" | "preview") => void;
  onMarkdownFile: (file?: File) => void;
};

export default function EventMarkdownEditor({
  register,
  errors,
  watch,
  markdownView,
  setMarkdownView,
  onMarkdownFile,
}: EventMarkdownEditorProps) {
  const descriptionValue = watch("description");

  return (
    <Card padding="lg" hoverEffect={false} className="space-y-4">
      <h2 className="text-base font-bold text-(--text-primary) border-b border-(--border-color) pb-3">
        3. Full Description (Markdown)
      </h2>

      <div className="rounded-md border border-(--border-color) overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-(--border-color) bg-(--card-hover)/30 p-2">
          <div className="flex gap-1">
            <Button
              type="button"
              variant={markdownView === "write" ? "tab-active" : "tab-inactive"}
              size="sm"
              onClick={() => setMarkdownView("write")}
            >
              Write
            </Button>
            <Button
              type="button"
              variant={markdownView === "preview" ? "tab-active" : "tab-inactive"}
              size="sm"
              onClick={() => setMarkdownView("preview")}
            >
              Preview
            </Button>
          </div>

          {markdownView === "write" && (
            <label className="cursor-pointer rounded-md border border-(--border-color) bg-(--card-bg) px-3 py-1 text-xs font-semibold text-(--text-primary) hover:bg-(--card-hover) transition">
              Import .md
              <input
                type="file"
                accept=".md,.markdown,text/markdown"
                onChange={(e) => onMarkdownFile(e.target.files?.[0])}
                className="hidden"
              />
            </label>
          )}
        </div>

        {markdownView === "write" ? (
          <div className="p-4">
            <textarea
              {...register("description")}
              rows={14}
              placeholder="# Event Overview&#10;&#10;Write full event details here in Markdown..."
              className="w-full min-h-72 resize-y bg-transparent text-xs leading-relaxed text-(--text-primary) outline-none font-mono"
            />
            {errors.description && (
              <span className="mt-1 block text-[11px] font-medium text-red-500">
                {errors.description.message}
              </span>
            )}
          </div>
        ) : (
          <div className="min-h-72 p-5 text-xs leading-relaxed text-(--text-primary) prose dark:prose-invert max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {descriptionValue || "_Your Markdown preview will appear here._"}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </Card>
  );
}