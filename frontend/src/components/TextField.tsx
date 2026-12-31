import { useId, type ReactNode } from "react";

type TextFieldProps = {
  label: string;
  labelAction?: ReactNode;
  name: string;
  type?: "text" | "email" | "password";
  autoComplete: string;
  placeholder?: string;
  error?: string;
  minLength?: number;
  maxLength?: number;
};

export default function TextField({
  label,
  labelAction,
  name,
  type = "text",
  autoComplete,
  placeholder,
  error,
  minLength,
  maxLength,
}: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block font-sans text-sm font-medium text-[#191034]">
          {label}
        </label>
        {labelAction}
      </div>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required
        minLength={minLength}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="mt-1.5 block w-full rounded-lg border border-[#d5cfef] bg-white px-3.5 py-2.5 font-sans text-sm text-[#191034] placeholder-[#a39ac1] shadow-[0_1px_2px_rgba(25,16,52,0.03)] transition-all focus:border-[#7c3aed] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/20"
      />
      {error && (
        <p id={errorId} className="mt-1.5 font-sans text-xs font-medium text-[#dc2626]">
          {error}
        </p>
      )}
    </div>
  );
}
