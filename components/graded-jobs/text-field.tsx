type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Shows a bigger box with this many lines. */
  rows?: number;
  type?: "text" | "url";
  placeholder?: string;
  required?: boolean;
};

export function TextField({
  label,
  value,
  onChange,
  rows,
  type = "text",
  ...props
}: TextFieldProps) {
  const className =
    "mt-1 block w-full rounded-md border border-foreground/20 p-2";

  return (
    <label className="block">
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
