import type { RootState } from '../index';

export const selectContactState = (state: RootState) => state.contact;
export const selectContactLoading = (state: RootState) => state.contact.loading;
export const selectContactStatus = (state: RootState) => ({
  successMessage: state.contact.successMessage,
  error: state.contact.error,
});
