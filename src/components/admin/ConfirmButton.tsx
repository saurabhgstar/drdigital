'use client';
import type { ButtonHTMLAttributes } from 'react';

/** A submit button that asks for confirmation before the form is sent. */
export default function ConfirmButton({ message, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { message: string }) {
  return <button {...props} onClick={(e) => { if (!confirm(message)) e.preventDefault(); }} />;
}
