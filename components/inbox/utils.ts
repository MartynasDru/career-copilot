/** The address that opens a job. Without a job, it is the address of the list. */
export function getJobAddress(jobId: number | null) {
  return jobId === null ? "/" : `/?job=${jobId}`;
}

const companyColors = [
  "bg-company-1",
  "bg-company-2",
  "bg-company-3",
  "bg-company-4",
  "bg-company-5",
  "bg-company-6",
];

/**
 * Picks a colour from the letters of the name, so a company keeps the same colour
 * on every visit without saving it anywhere. Two companies can share a colour.
 */
export function getCompanyColor(company: string) {
  const sum = [...company].reduce(
    (total, letter) => total + letter.charCodeAt(0),
    0,
  );

  return companyColors[sum % companyColors.length];
}
