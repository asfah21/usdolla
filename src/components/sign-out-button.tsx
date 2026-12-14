"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LogOut } from "lucide-react";

import { DesignIcon } from "@/components/design-icon";

export function SignOutButton() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    function handlePageHide() {
      setOpen(false);
      const dialog = dialogRef.current;
      if (dialog?.open) {
        dialog.close();
      }
    }

    window.addEventListener("pagehide", handlePageHide);
    return () => window.removeEventListener("pagehide", handlePageHide);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-between py-4 text-left"
      >
        <span className="text-[14px] font-medium text-pink">Sign out</span>
        <DesignIcon name="back" size={16} color="#cacaca" className="rotate-180" />
      </button>

      <dialog
        ref={dialogRef}
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            setOpen(false);
          }
        }}
        aria-labelledby={titleId}
        className="fixed inset-0 m-auto h-fit w-[min(327px,calc(100vw-48px))] rounded-[24px] border-0 bg-white p-6 text-center shadow-[0_30px_80px_-30px_rgba(21,17,92,0.55)]"
      >
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#ffe8ee] text-pink">
          <LogOut className="size-5" aria-hidden="true" />
        </span>
        <h2 id={titleId} className="mt-4 text-[20px] font-semibold tracking-tight text-brand">
          Sign out?
        </h2>
        <p className="mt-2 text-[12px] leading-relaxed text-[#979797]">
          Are you sure you want to sign out of your USDolla wallet?
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex h-11 items-center justify-center rounded-[15px] border border-[#ececf4] bg-white text-[14px] font-medium text-[#343434] transition hover:border-brand/30 hover:text-brand"
          >
            Cancel
          </button>
          <form
            action="/api/auth/logout"
            method="post"
            onSubmit={() => {
              setOpen(false);
              const dialog = dialogRef.current;
              if (dialog?.open) {
                dialog.close();
              }
            }}
          >
            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center rounded-[15px] bg-pink text-[14px] font-semibold text-white transition hover:bg-[#e9355a]"
            >
              Sign out
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
