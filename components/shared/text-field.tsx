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
};

export function TextField({
  label,
  value,
  onChange,
  rows,
  type = "text",
  ...props
}: TextFieldProps) {
  // text-base is 16 px. With smaller text, iPhones zoom in when you tap the field.
  const className =
    "mt-1 block w-full rounded-lg border border-line bg-background px-3 py-2 text-base text-foreground";

  return (
    <label className="block text-sm text-muted">
      {label}
      {rows ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={rows}
          className={className}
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
