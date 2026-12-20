import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BookmarkPlus, X } from "lucide-react";
import { Editor } from "./Dictionary";
import { key, norm, type Props, type Word } from "./model";
import { useMeanings } from "./lexicon";
import { Audio } from "./ui";
import { practice, type Session } from "./practice";
import { Quiz } from "./Quiz";

// Long-press fallback for touch browsers that leave the selection empty.
function selectAtPoint(x: number, y: number) {
  const selection = window.getSelection();
  if (!selection || selection.toString()) return;
  const caret = document.caretPositionFromPoint?.(x, y);
  const range = caret ? null : document.caretRangeFromPoint?.(x, y);
  const node = caret?.offsetNode ?? range?.startContainer;
  const offset = caret?.offset ?? range?.startOffset;
  if (!(node instanceof Text) || offset == null) return;
  const word = [...node.data.matchAll(/[\p{L}’'-]+/gu)].find(
    (match) => match.index <= offset && match.index + match[0].length >= offset,
  );
  if (!word || !/[a-záéíóúüñ]/i.test(word[0])) return;
  const highlight = new Range();
  highlight.setStart(node, word.index);
  highlight.setEnd(node, word.index + word[0].length);
  if (
    !Array.from(highlight.getClientRects()).some(
      (r) => r.left <= x && r.right >= x && r.top <= y && r.bottom >= y,
    )
  )
    return;
  selection.removeAllRanges();
  selection.addRange(highlight);
}
type Picked = {
  term: string;
  example: string;
  rect: DOMRect;
  host: HTMLElement;
};
export function SelectionTools({ p }: { p: Props }) {
  const {
    b,
    t,
    data: { lang },
  } = p;
  const [picked, set] = useState<Picked>();
  const [editing, edit] = useState<Picked>();
  const [session, run] = useState<Session>();
  const menu = useRef<HTMLDivElement>(null);
  const suggestions = useMeanings(lang, picked?.term ?? "");
  const known = (term: string) =>
    b.words.find((w) => key(w.term) === key(term)) ??
    b.words.find((w) => norm(w.term) === norm(term));
  const word = picked && known(picked.term);
  const meaning = (word?.ru ?? suggestions).slice(0, 3).join(" · ");
  function clear() {
    const field = document.activeElement;
    if (field instanceof HTMLTextAreaElement)
      field.setSelectionRange(field.selectionEnd, field.selectionEnd);
    window.getSelection()?.removeAllRanges();
    set(undefined);
  }
  function drill(w: Word) {
    clear();
    run(practice("cards", [w], lang, t));
  }
  useEffect(() => {
    let timer = 0;
    function read() {
      const sel = window.getSelection();
      const area =
        document.activeElement instanceof HTMLTextAreaElement
          ? document.activeElement
          : null;
      const term = (
        area
          ? area.value.slice(area.selectionStart, area.selectionEnd)
          : (sel?.toString() ?? "")
      )
        .trim()
        .replace(/\s+/g, " ")
        .replace(/^[“«"¿¡(]+|[”»".,;:!?)]+$/g, "");
      if (
        (!area && !sel?.rangeCount) ||
        !term ||
        term.length > 200 ||
        !/[a-záéíóúüñ]/i.test(term)
      )
        return set(undefined);
      const range = area ? null : sel!.getRangeAt(0);
      const node = area ?? range!.startContainer;
      const el = node instanceof Element ? node : node.parentElement;
      if (
        !el ||
        el.closest("input,.clipMenu,[role=listbox],.decision,header") ||
        !el.closest("main,dialog")
      )
        return set(undefined);
      const rect = (area ?? range!).getBoundingClientRect();
      if (!rect.width || rect.bottom < 0 || rect.top > innerHeight)
        return set(undefined);
      const text =
        area?.value ??
        el
          .closest(".reader>span,p,h1,h2,h3,.passage,.entry")
          ?.textContent?.trim() ??
        "";
      const example =
        text
          .split(/(?<=[.!?])\s+/)
          .find((sentence) => sentence.includes(term)) ?? text;
      set({
        term,
        example: example === term ? "" : example.slice(0, 400),
        rect,
        host: el.closest("dialog") ?? document.body,
      });
    }
    function change() {
      window.clearTimeout(timer);
      timer = window.setTimeout(read, 95);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && menu.current) {
        e.preventDefault();
        e.stopImmediatePropagation();
        clear();
      }
    }
    function guard(e: MouseEvent) {
      const el = e.target as Element;
      if (
        window.getSelection()?.toString() &&
        el.closest("button") &&
        !el.closest(".clipMenu") &&
        e.detail > 0 &&
        el.contains(window.getSelection()?.anchorNode ?? null)
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    let hold = 0,
      startX = 0,
      startY = 0;
    function stop() {
      window.clearTimeout(hold);
    }
    function down(e: PointerEvent) {
      stop();
      if (
        e.pointerType !== "touch" ||
        !e.isPrimary ||
        !(e.target instanceof Element) ||
        !e.target.closest("main,dialog") ||
        e.target.closest("input,textarea,.clipMenu,select,a,summary")
      )
        return;
      startX = e.clientX;
      startY = e.clientY;
      hold = window.setTimeout(() => selectAtPoint(startX, startY), 510);
    }
    function move(e: PointerEvent) {
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 10) stop();
    }
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("pointermove", move, true);
    document.addEventListener("pointerup", stop, true);
    document.addEventListener("pointercancel", stop, true);
    document.addEventListener("selectionchange", change);
    document.addEventListener("click", guard, true);
    document.addEventListener("keydown", escape, true);
    document.addEventListener("select", change, true);
    window.addEventListener("scroll", change, true);
    window.addEventListener("resize", change);
    return () => {
      clearTimeout(timer);
      stop();
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("pointermove", move, true);
      document.removeEventListener("pointerup", stop, true);
      document.removeEventListener("pointercancel", stop, true);
      document.removeEventListener("selectionchange", change);
      document.removeEventListener("click", guard, true);
      document.removeEventListener("keydown", escape, true);
      document.removeEventListener("select", change, true);
      window.removeEventListener("scroll", change, true);
      window.removeEventListener("resize", change);
    };
  }, []);
  useLayoutEffect(() => {
    const box = menu.current;
    if (!picked || !box) return;
    const r = picked.rect;
    box.style.left =
      Math.max(
        8,
        Math.min(
          innerWidth - box.offsetWidth - 8,
          r.left + (r.width - box.offsetWidth) / 2,
        ),
      ) + "px";
    const below = r.bottom + 18;
    box.style.top =
      Math.max(
        8,
        below + box.offsetHeight < innerHeight
          ? below
          : r.top - box.offsetHeight - 12,
      ) + "px";
  }, [picked, meaning]);
  return (
    <>
      {picked &&
        picked.host.isConnected &&
        createPortal(
          <div
            ref={menu}
            className="clipMenu"
            onMouseDown={(e) => e.preventDefault()}
          >
            <div className="row">
              <strong>{picked.term}</strong>
              <Audio t={t} lang={lang} text={picked.term} />
              <button
                className="icon push"
                title={t("Закрыть", "Close")}
                onClick={clear}
              >
                <X />
              </button>
            </div>
            {meaning && <p>{meaning}</p>}
            <div className="row wrap">
              <button
                className="primary"
                onClick={() => {
                  edit(picked);
                  clear();
                }}
              >
                <BookmarkPlus size={17} />
                {word
                  ? t("Карточка", "Edit card")
                  : t("В словарь", "Save word")}
              </button>
              {word && (
                <button onClick={() => drill(word)}>
                  {t("Тренировать", "Practice")}
                </button>
              )}
            </div>
          </div>,
          picked.host,
        )}
      {editing && (
        <Editor
          p={p}
          draft={editing.term}
          example={editing.example}
          word={known(editing.term)}
          close={() => edit(undefined)}
          train={drill}
        />
      )}
      {session && (
        <Quiz
          key={session.items[0].w?.id}
          {...p}
          session={session}
          close={() => run(undefined)}
        />
      )}
    </>
  );
}
