type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Shows a bigger box with this many lines. */
  rows?: number;
  type?: "text" | "url";
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  /** On a phone, the label moves inside the empty field, which is one line that grows. */
  isCompactOnPhone?: boolean;
};

export function TextField({
  label,
  value,
  onChange,
  rows,
  type = "text",
  isCompactOnPhone = false,
  ...props
}: TextFieldProps) {
  // text-base is 16 px. With smaller text, iPhones zoom in when you tap the field.
  const className =
    "mt-1 block w-full rounded-lg border border-line bg-background px-3 py-2 text-base text-foreground";
  const compactClassName =
    "max-md:mt-0 max-md:field-sizing-content max-md:max-h-40 max-md:resize-none md:placeholder:text-transparent";

  return (
    <label className="block text-sm text-muted">
      <span className={isCompactOnPhone ? "max-md:sr-only" : ""}>{label}</span>
      {rows ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={rows}
          placeholder={isCompactOnPhone ? label : undefined}
          className={`${className} ${isCompactOnPhone ? compactClassName : ""}`}
          {...props}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={className}
          {...props}
        />
      )}
    </label>
  );
}
