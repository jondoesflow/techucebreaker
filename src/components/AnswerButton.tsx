import { ReactNode } from "react";

const palette = [
  "bg-choice-red hover:bg-red-700",
  "bg-choice-blue hover:bg-blue-800",
  "bg-choice-yellow hover:bg-yellow-600",
  "bg-choice-green hover:bg-green-700",
];

const shapes = ["▲", "◆", "●", "■"];

export default function AnswerButton({
  index,
  children,
  onClick,
  disabled,
  selected,
  dim,
}: {
  index: number;
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  selected?: boolean;
  dim?: boolean;
}) {
  const color = palette[index % palette.length];
  const shape = shapes[index % shapes.length];
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={[
        "group flex min-h-[90px] w-full items-center gap-4 rounded-2xl p-5 text-left text-white shadow-md transition",
        color,
        disabled ? "cursor-not-allowed opacity-60" : "active:scale-[0.98]",
        selected ? "ring-4 ring-white" : "",
        dim ? "opacity-50" : "",
      ].join(" ")}
    >
      <span className="text-3xl font-black">{shape}</span>
      <span className="flex-1 text-xl font-bold">{children}</span>
    </button>
  );
}
