import { useMutation } from "@tanstack/react-query";
import type {
  CreateTransactionRequest,
  CreateTransactionResponse,
  ConfirmTransactionRequest,
  ConfirmTransactionResponse,
} from "../types";

const DEFAULT_HEADERS = {
  "Content-Type": "application/json",
};

async function postJson<TReq, TRes>(url: string, body: TReq): Promise<TRes> {
  const response = await fetch(url, {
    method: "POST",
    headers: DEFAULT_HEADERS,
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `Error ${response.status}: ${errorBody || response.statusText}`
    );
  }

  return response.json();
}

/**
 * Hook para crear una transacción en el backend.
 */
export function useCreateTransaction(apiUrl: string) {
  return useMutation<
    CreateTransactionResponse,
    Error,
    CreateTransactionRequest
  >({
    mutationFn: (data) =>
      postJson<CreateTransactionRequest, CreateTransactionResponse>(
        `${apiUrl}/create-transaction`,
        data
      ),
  });
}

/**
 * Hook para confirmar una transacción en el backend.
 */
export function useConfirmTransaction(apiUrl: string) {
  return useMutation<
    ConfirmTransactionResponse,
    Error,
    ConfirmTransactionRequest
  >({
    mutationFn: (data) =>
      postJson<ConfirmTransactionRequest, ConfirmTransactionResponse>(
        `${apiUrl}/confirm-transaction`,
        data
      ),
  });
}
