import { useState, useEffect, type ReactNode } from "react";
import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { Modal } from "./ui";
import { onRequest, type Request } from "./feedback";
import type { T } from "./model";
type Value = string | number;
export function Picker({
  value,
  label,
  options,
  change,
  trigger,
}: {
  value: Value;
  label: string;
  options: [Value, string][];
  change: (value: string) => void;
  trigger?: ReactNode;
}) {
  const [container, parent] = useState<HTMLDialogElement | null>(null);
  const [open, toggle] = useState(false);
  return (
    <Select.Root
      value={"v" + value}
      onValueChange={(v) => change(v.slice(1))}
      open={open}
      onOpenChange={toggle}
    >
      <Select.Trigger
        ref={(node) => {
          if (node) parent(node.closest("dialog"));
        }}
        aria-label={label}
        className={trigger ? "language" : "picker"}
      >
        {trigger ?? (
          <span>
            {options.find(([id]) => String(id) === String(value))?.[1]}
          </span>
        )}
        <Select.Icon asChild>
          <ChevronDown size={17} />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal container={container}>
        <Select.Content
          className="menu"
          position="popper"
          sideOffset={6}
          collisionPadding={12}
          onEscapeKeyDown={(e) => e.stopPropagation()}
        >
          <Select.ScrollUpButton className="scrollPick">
            <ChevronUp size={16} />
          </Select.ScrollUpButton>
          <Select.Viewport>
            {options.map(([id, name]) => (
              <Select.Item className="option" key={id} value={"v" + id}>
                <Select.ItemText>{name}</Select.ItemText>
                <Select.ItemIndicator>
                  <Check size={17} />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
          <Select.ScrollDownButton className="scrollPick">
            <ChevronDown size={16} />
          </Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
export function Feedback({ t }: { t: T }) {
  const [queue, set] = useState<Request[]>([]);
  useEffect(() => onRequest((req) => set((list) => [...list, req])), []);
  const [invalid, error] = useState(false);
  const req = queue[0];
  if (!req) return null;
  function finish(value: string | null) {
    error(false);
    set((list) => list.slice(1));
    req.resolve(value);
  }
  const cancel = () => finish(null);
  return (
    <Modal
      title={
        req.initial != null
          ? req.message
          : req.action
            ? t("Подтверждение", "Confirm")
            : t("Сообщение", "Notice")
      }
      close={cancel}
    >
      <form
        className="decision"
        onSubmit={(e) => {
          e.preventDefault();
          const name = String(
            new FormData(e.currentTarget).get("name") ?? "ok",
          ).trim();
          if (!name) return error(true);
          finish(name);
        }}
      >
        {req.initial != null ? (
          <input
            autoFocus
            aria-label={req.message}
            name="name"
            maxLength={60}
            aria-invalid={invalid}
            onChange={() => error(false)}
            defaultValue={req.initial}
          />
        ) : (
          <p>{req.message}</p>
        )}
        {invalid && <p role="alert">{t("Введи название", "Enter a name")}</p>}
        <div className="row wrap">
          {req.action && (
            <button type="button" onClick={cancel}>
              {t("Отмена", "Cancel")}
            </button>
          )}
          <button className="primary push">
            {req.action ?? t("Понятно", "OK")}
          </button>
        </div>
      </form>
    </Modal>
  );
}
