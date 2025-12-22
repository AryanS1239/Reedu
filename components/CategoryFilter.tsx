"use client";

type Props = {
  categories: string[];
  active: string;
  onChange: (c: string) => void;
};

export default function CategoryFilter({
  categories,
  active,
  onChange,
}: Props) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-4 mb-6">
      {["All", ...categories].map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition
            ${
              active === cat
                ? "bg-yellow-400 text-black"
                : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
            }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
