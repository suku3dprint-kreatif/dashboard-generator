import type { TextWidget } from "@/lib/config/types";

export function TextWidgetView({ widget }: { widget: TextWidget }) {
  if (widget.variant === "title") {
    return <h2 className="text-xl font-semibold tracking-tight">{widget.content}</h2>;
  }
  return <p className="whitespace-pre-wrap text-sm text-muted">{widget.content}</p>;
}
