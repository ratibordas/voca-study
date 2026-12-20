import {
  Puzzle,
  Keyboard,
  Brain,
  NotebookPen,
  AudioLines,
  TextCursorInput,
  SquareCheckBig,
  Shuffle,
  Languages,
  BookOpen,
  MessageCircle,
  AlignLeft,
} from "lucide-react";
export function Art({ i }: { i: number }) {
  const Icon = [
    Languages,
    Keyboard,
    NotebookPen,
    Puzzle,
    MessageCircle,
    TextCursorInput,
    BookOpen,
    AudioLines,
    SquareCheckBig,
    AlignLeft,
    Shuffle,
    Brain,
    Languages,
    Shuffle,
  ][i - 4];
  if (Icon)
    return (
      <div className="art">
        <Icon size={47} />
      </div>
    );
  return (
    <svg className="art" viewBox="0 0 90 80" fill="none">
      {i === 0 ? (
        <>
          <rect
            width="47"
            height="57"
            rx="8"
            x="6"
            y="18"
            transform="rotate(-14 6 18)"
            fill="#6953bd"
          />
          <rect
            width="47"
            height="58"
            rx="8"
            x="11"
            y="12"
            transform="rotate(-10 11 12)"
            fill="#9983ee"
          />
          <g transform="rotate(10 54 42)">
            <rect width="48" height="59" rx="9" x="28" y="13" fill="#8a6be8" />
            <rect width="48" height="57" rx="9" x="28" y="10" fill="#c5b5ff" />
            <path
              fill="#7752ce"
              d="M52 22l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2Z"
            />
          </g>
        </>
      ) : i === 1 ? (
        <>
          <path
            fill="#42b89f"
            d="M8 20q0-10 10-10h36q9 0 9 10v23q0 9-9 9H32L17 64V52q-9 0-9-9Z"
          />
          <path
            fill="#8af3cf"
            d="M8 16Q8 7 18 7h36q9 0 9 9v23q0 9-9 9H30L17 59V48q-9 0-9-9Z"
          />
          <text fontSize="30" x="21" y="39" fontWeight="900" fill="#197963">
            A
          </text>
          <path
            d="M39 39q0-9 9-9h25q9 0 9 9v17q0 8-9 8v10L61 64H48q-9 0-9-9Z"
            fill="#50c4ab"
          />
          <text fontSize="24" x="52" y="55" fontWeight="900" fill="#e0fff9">
            Я
          </text>
        </>
      ) : i === 2 ? (
        <>
          {["A", "B", "C"].map((c, j) => (
            <g
              key={c}
              transform={
                [
                  "translate(20 10) rotate(-13 18 18)",
                  "translate(8 42)",
                  "translate(47 37) rotate(11 18 18)",
                ][j]
              }
            >
              <rect width="35" height="34" rx="7" fill="#ba663b" />
              <rect
                width="35"
                height="30"
                rx="7"
                fill={["#ffdb87", "#ffad71", "#ff885f"][j]}
              />
              <text fontSize="22" x="10" y="23" fontWeight="900" fill="#8c4128">
                {c}
              </text>
            </g>
          ))}
        </>
      ) : (
        <g transform="rotate(11 45 42)">
          <path
            d="M13 51V38a32 32 0 0 1 64 0v13"
            stroke="#578ede"
            strokeWidth="10"
          />
          <path
            d="M13 43V37a32 32 0 0 1 64 0v6"
            stroke="#91cbff"
            strokeWidth="6"
          />
          {[7, 61].map((x) => (
            <g key={x}>
              <rect
                x={x}
                y="38"
                width="23"
                height="32"
                rx="10"
                fill="#3772cc"
              />
              <rect
                x={x + 4}
                y="35"
                width="17"
                height="34"
                rx="8"
                fill="#87c3ff"
              />
              <rect
                x={x + 8}
                y="40"
                width="9"
                height="24"
                rx="5"
                fill="#5895ea"
              />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
