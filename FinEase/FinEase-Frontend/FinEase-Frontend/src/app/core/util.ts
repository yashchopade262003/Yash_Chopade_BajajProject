/** Turns an HttpErrorResponse from Spring Boot into a readable message. */
export function errMsg(e: any): string {
  if (e?.status === 0) return 'Cannot reach a backend service. Make sure the User-Loan service (8081) and Repayment service (8082) are running.';
  const body = e?.error;
  if (body?.details && Object.keys(body.details).length) return Object.values(body.details).join(' · ');
  return body?.message || 'Something went wrong. Please try again.';
}
