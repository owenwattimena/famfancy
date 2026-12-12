/** Dialog konfirmasi yang bisa di-await: `if (await ask({...})) ...`. Ditampilkan oleh ConfirmDialog. */
export interface ConfirmRequest {
  title: string;
  message?: string;
  yes: string;
  no?: string;
  danger?: boolean;
}

export const confirmState = $state<{ req: ConfirmRequest | null }>({ req: null });
let resolver: ((ok: boolean) => void) | null = null;

export function ask(req: ConfirmRequest): Promise<boolean> {
  resolver?.(false);
  confirmState.req = req;
  return new Promise((resolve) => (resolver = resolve));
}

export function answer(ok: boolean) {
  confirmState.req = null;
  resolver?.(ok);
  resolver = null;
}
