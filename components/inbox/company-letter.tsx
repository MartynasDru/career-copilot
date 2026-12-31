import { getCompanyColor } from "./utils";

/** The first letter of a company's name. Its colour makes the company easy to spot in a list. */
export function CompanyLetter({ company }: { company: string }) {
  return (
    <span
      aria-hidden="true" // the company's full name is always next to it
      className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-semibold ${getCompanyColor(company)}`}
    >
      {company.charAt(0).toUpperCase()}
    </span>
  );
}
