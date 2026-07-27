"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Program } from "@/lib/types";
import { Modal } from "@/components/Modal";
import { DistinctionApplyForm } from "@/components/forms/DistinctionApplyForm";
import { ProgramRegisterForm } from "@/components/forms/ProgramRegisterForm";
import { LoginForm, RegisterForm } from "@/components/forms/AuthForms";
import { ProgramDetailBody } from "@/components/ProgramDetail";

type ModalState =
  | { type: "closed" }
  | { type: "distinction"; typeSlug?: string }
  | { type: "register"; program: Program }
  | { type: "programDetail"; program: Program }
  | { type: "login"; nextPath?: string }
  | { type: "signup" };

interface FormModalsApi {
  openDistinctionApply: (typeSlug?: string) => void;
  openProgramRegister: (program: Program) => void;
  openProgramDetail: (program: Program) => void;
  openLogin: (nextPath?: string) => void;
  openRegister: () => void;
  close: () => void;
}

const FormModalsContext = createContext<FormModalsApi | null>(null);

export function FormModalsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ModalState>({ type: "closed" });

  const close = useCallback(() => setState({ type: "closed" }), []);
  const openDistinctionApply = useCallback((typeSlug?: string) => {
    setState({ type: "distinction", typeSlug });
  }, []);
  const openProgramRegister = useCallback((program: Program) => {
    setState({ type: "register", program });
  }, []);
  const openProgramDetail = useCallback((program: Program) => {
    setState({ type: "programDetail", program });
  }, []);
  const openLogin = useCallback((nextPath?: string) => {
    setState({ type: "login", nextPath });
  }, []);
  const openRegister = useCallback(() => {
    setState({ type: "signup" });
  }, []);

  // Never leave the page scroll-locked if a modal is dismissed/unmounted oddly
  useEffect(() => {
    if (state.type === "closed") {
      document.body.style.overflow = "";
    }
  }, [state.type]);

  useEffect(() => {
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const api = useMemo(
    () => ({
      openDistinctionApply,
      openProgramRegister,
      openProgramDetail,
      openLogin,
      openRegister,
      close,
    }),
    [openDistinctionApply, openProgramRegister, openProgramDetail, openLogin, openRegister, close]
  );

  const registerTitle =
    state.type === "register" ? `Register · ${state.program.title}` : "Register";
  const registerSubtitle = state.type === "register" ? state.program.location : undefined;
  const detailTitle =
    state.type === "programDetail" ? state.program.title : "Program";
  const detailSubtitle =
    state.type === "programDetail"
      ? [state.program.location, state.program.kind].filter(Boolean).join(" · ")
      : undefined;

  return (
    <FormModalsContext.Provider value={api}>
      {children}

      <Modal
        open={state.type === "distinction"}
        onClose={close}
        title="Distinction application"
        subtitle="Submit your details and portfolio, then continue to Stripe."
        wide
      >
        {state.type === "distinction" ? (
          <DistinctionApplyForm
            key={state.typeSlug ?? "default"}
            initialTypeSlug={state.typeSlug}
            onSuccess={close}
          />
        ) : null}
      </Modal>

      <Modal
        open={state.type === "register"}
        onClose={close}
        title={registerTitle}
        subtitle={registerSubtitle}
      >
        {state.type === "register" ? (
          <ProgramRegisterForm program={state.program} onSuccess={close} />
        ) : null}
      </Modal>

      <Modal
        open={state.type === "programDetail"}
        onClose={close}
        title={detailTitle}
        subtitle={detailSubtitle}
        size="xl"
      >
        {state.type === "programDetail" ? (
          <ProgramDetailBody
            key={state.program.id}
            program={state.program}
            onRegistered={close}
          />
        ) : null}
      </Modal>

      <Modal
        open={state.type === "login"}
        onClose={close}
        title="Sign in"
        subtitle="Access your IVAF member account"
      >
        {state.type === "login" ? (
          <LoginForm
            nextPath={state.nextPath}
            onSuccess={close}
            onSwitchRegister={() => setState({ type: "signup" })}
          />
        ) : null}
      </Modal>

      <Modal
        open={state.type === "signup"}
        onClose={close}
        title="Join IVAF"
        subtitle="Create your member account"
      >
        {state.type === "signup" ? (
          <RegisterForm
            onSuccess={close}
            onSwitchLogin={() => setState({ type: "login", nextPath: "/admin" })}
          />
        ) : null}
      </Modal>
    </FormModalsContext.Provider>
  );
}

export function useFormModals() {
  const ctx = useContext(FormModalsContext);
  if (!ctx) throw new Error("useFormModals must be used within FormModalsProvider");
  return ctx;
}
