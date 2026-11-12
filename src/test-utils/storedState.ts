import { EMPTY_USER_STATE, readStoredUserState, type UserState } from "@/domain/userState";

/** Testlerde kayıtlı metni okur: kayıt yok ya da tanınmıyorsa boş durum. */
export function parseStoredUserState(raw: string | null): UserState {
  return raw === null ? EMPTY_USER_STATE : readStoredUserState(raw) ?? EMPTY_USER_STATE;
}
