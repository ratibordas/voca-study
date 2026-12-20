import { useEffect, useRef, type ReactNode } from "react";
import { Volume2, X } from "lucide-react";
import { speak, type Lang, type T } from "./model";
export function Modal({
  title,
  close,
  children,
  wide = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      className={wide ? "wide" : ""}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="row between">
        <h2>{title}</h2>
        <button className="icon" aria-label="×" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Audio({ text, lang, t }: { text: string; lang: Lang; t: T }) {
  return (
    <button
      type="button"
      className="icon"
      title={t("Озвучить", "Listen")}
      onClick={() => speak(text, lang, t)}
    >
      <Volume2 size={19} />
    </button>
  );
}
