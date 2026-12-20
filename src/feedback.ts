export type Request = {
  message: string;
  action?: string;
  initial?: string;
  resolve: (value: string | null) => void;
};
let listener: ((request: Request) => void) | undefined;
export function onRequest(fn: (request: Request) => void) {
  listener = fn;
  return () => {
    listener = undefined;
  };
}
function ask(message: string, action?: string, initial?: string) {
  return new Promise<string | null>((resolve) =>
    listener?.({ message, action, initial, resolve }),
  );
}
export function notify(message: string) {
  void ask(message);
}
export const confirmAction = async (message: string, action: string) =>
  (await ask(message, action)) !== null;
export const askName = (message: string, action: string, initial: string) =>
  ask(message, action, initial);
