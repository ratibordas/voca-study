import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { Volume2, X } from "lucide-react";
import { speak, type Lang, type T } from "./model";
export function Modal({
  title,
  close,
  children,
  wide = false,
  full = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  wide?: boolean;
  full?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const opener = document.activeElement;
    el.showModal();
    el.querySelector<HTMLInputElement>("input[name=name]")?.focus();
    return () => {
      el.close();
      if (opener instanceof HTMLElement && opener.isConnected)
        opener.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      aria-label={title}
      className={full ? "wide focused" : wide ? "wide" : ""}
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
export const Voice = createContext<string | undefined>(undefined);
export function Audio({ text, lang, t }: { text: string; lang: Lang; t: T }) {
  const voice = useContext(Voice);
  return (
    <button
      type="button"
      className="icon"
      title={t("Озвучить", "Listen")}
      onClick={() => speak(text, lang, t, voice)}
    >
      <Volume2 size={19} />
    </button>
  );
}
