"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type {
  AboutAccordionItem,
  CommunityMember,
  DistinctionType,
  FaqItem,
  GalleryItem,
  Program,
  SiteInfo,
} from "@/lib/types";
import { DEFAULT_MEMBER_GALLERY_SECTION, defaultPlacementsForSection, withSyncedPublished } from "@/lib/types";
import { Modal } from "@/components/Modal";
import {
  AboutEntityForm,
  DistinctionTypeEntityForm,
  FaqEntityForm,
  GalleryItemEntityForm,
  MemberEntityForm,
  ProgramEntityForm,
  SiteEntityForm,
  type GalleryFormScope,
} from "@/components/forms/ContentEntityForms";
import type { EntityFormMode } from "@/components/forms/EntityFormShell";

type ContentModalState =
  | { type: "closed" }
  | {
      type: "member";
      item: CommunityMember;
      mode: EntityFormMode;
      isNew: boolean;
      awardsLocked: boolean;
      ownerAudience: boolean;
    }
  | {
      type: "gallery";
      item: GalleryItem;
      mode: EntityFormMode;
      isNew: boolean;
      scope: GalleryFormScope;
      ownerAudience: boolean;
    }
  | { type: "program"; item: Program; mode: EntityFormMode; isNew: boolean }
  | { type: "distinctionType"; item: DistinctionType; mode: EntityFormMode; isNew: boolean }
  | { type: "faq"; item: FaqItem; mode: EntityFormMode; isNew: boolean }
  | { type: "about"; item: AboutAccordionItem; mode: EntityFormMode; isNew: boolean }
  | { type: "site"; item: SiteInfo; mode: EntityFormMode };

interface ContentModalsApi {
  openMember: (
    item?: CommunityMember,
    mode?: EntityFormMode,
    opts?: { awardsLocked?: boolean; ownerAudience?: boolean },
  ) => void;
  openGalleryItem: (
    item?: GalleryItem,
    mode?: EntityFormMode,
    opts?: { scope?: GalleryFormScope; ownerAudience?: boolean },
  ) => void;
  openMemberPhoto: (
    member: Pick<CommunityMember, "id" | "full_name" | "kind">,
    item?: GalleryItem,
    mode?: EntityFormMode,
    opts?: { ownerAudience?: boolean },
  ) => void;
  openBtsGalleryItem: (item?: GalleryItem, mode?: EntityFormMode) => void;
  openProgram: (item?: Program, mode?: EntityFormMode) => void;
  openDistinctionType: (item?: DistinctionType, mode?: EntityFormMode) => void;
  openFaq: (item?: FaqItem, mode?: EntityFormMode) => void;
  openAbout: (item?: AboutAccordionItem, mode?: EntityFormMode) => void;
  openSite: (item: SiteInfo, mode?: EntityFormMode) => void;
  close: () => void;
}

const ContentModalsContext = createContext<ContentModalsApi | null>(null);

function blankMember(): CommunityMember {
  return {
    id: `cm-${crypto.randomUUID().slice(0, 8)}`,
    username: "",
    kind: "member",
    full_name: "",
    bio: "",
    avatar_url: "",
    location: "Kolkata",
    active: true,
    sort_order: 999,
    distinctions: [],
    testimonials: [],
  };
}

function blankGallery(partial?: Partial<GalleryItem>): GalleryItem {
  const section = partial?.section ?? "portfolio";
  const synced = withSyncedPublished({
    placements: partial?.placements ?? defaultPlacementsForSection(section),
  });
  return {
    id: `g-${crypto.randomUUID().slice(0, 8)}`,
    section,
    title: "",
    author: "",
    image_url: "",
    type: "wide",
    placements: synced.placements,
    published: synced.published,
    sort_order: 1,
    caption: "",
    votes: [],
    upvotes: 0,
    downvotes: 0,
    ...partial,
    ...synced,
  };
}

function blankProgram(): Program {
  return {
    id: `prog-${crypto.randomUUID().slice(0, 8)}`,
    kind: "course",
    title: "",
    slug: "",
    description: "",
    image_url: "",
    location: "Kolkata",
    price_inr: 0,
    features: [],
    active: true,
    sort_order: 999,
  };
}

function blankDistinction(): DistinctionType {
  return {
    id: `dt-${crypto.randomUUID().slice(0, 8)}`,
    name: "",
    slug: "",
    description: "",
    fee_usd: 0,
    reapply_fee_usd: 0,
    format: "",
    certificate_url: "",
    badge_url: "",
    criteria: [],
    rewards: [],
    active: true,
    sort_order: 999,
  };
}

function blankFaq(): FaqItem {
  return { id: `faq-${crypto.randomUUID().slice(0, 8)}`, question: "", answer: "", sort_order: 999 };
}

function blankAbout(): AboutAccordionItem {
  return { id: `about-${crypto.randomUUID().slice(0, 8)}`, title: "", body: "", sort_order: 999 };
}

export function ContentModalsProvider({
  children,
  onChanged,
}: {
  children: React.ReactNode;
  onChanged?: () => void;
}) {
  const [state, setState] = useState<ContentModalState>({ type: "closed" });

  const close = useCallback(() => setState({ type: "closed" }), []);
  const handleSaved = useCallback(() => {
    onChanged?.();
    close();
  }, [close, onChanged]);
  const handleDeleted = useCallback(() => {
    onChanged?.();
    close();
  }, [close, onChanged]);

  const api = useMemo<ContentModalsApi>(
    () => ({
      openMember: (item, mode = "view", opts) =>
        setState({
          type: "member",
          item: item ?? blankMember(),
          mode: item ? mode : "edit",
          isNew: !item,
          awardsLocked: opts?.awardsLocked ?? false,
          ownerAudience: opts?.ownerAudience ?? false,
        }),
      openGalleryItem: (item, mode = "view", opts) =>
        setState({
          type: "gallery",
          item: item ?? blankGallery(),
          mode: item ? mode : "edit",
          isNew: !item,
          scope: opts?.scope ?? "full",
          ownerAudience: opts?.ownerAudience ?? false,
        }),
      openMemberPhoto: (member, item, mode = "view", opts) =>
        setState({
          type: "gallery",
          item:
            item ??
            blankGallery({
              section: DEFAULT_MEMBER_GALLERY_SECTION,
              member_id: member.id,
              author: member.full_name,
              member_kind: member.kind,
            }),
          mode: item ? mode : "edit",
          isNew: !item,
          scope: "member",
          ownerAudience: opts?.ownerAudience ?? false,
        }),
      openBtsGalleryItem: (item, mode = "view") =>
        setState({
          type: "gallery",
          item:
            item ??
            blankGallery({
              section: "behind_the_scenes",
              author: "IVAF Team",
              member_id: undefined,
              member_kind: undefined,
              votes: undefined,
              upvotes: undefined,
              downvotes: undefined,
            }),
          mode: item ? mode : "edit",
          isNew: !item,
          scope: "bts",
          ownerAudience: false,
        }),
      openProgram: (item, mode = "view") =>
        setState({
          type: "program",
          item: item ?? blankProgram(),
          mode: item ? mode : "edit",
          isNew: !item,
        }),
      openDistinctionType: (item, mode = "view") =>
        setState({
          type: "distinctionType",
          item: item ?? blankDistinction(),
          mode: item ? mode : "edit",
          isNew: !item,
        }),
      openFaq: (item, mode = "view") =>
        setState({
          type: "faq",
          item: item ?? blankFaq(),
          mode: item ? mode : "edit",
          isNew: !item,
        }),
      openAbout: (item, mode = "view") =>
        setState({
          type: "about",
          item: item ?? blankAbout(),
          mode: item ? mode : "edit",
          isNew: !item,
        }),
      openSite: (item, mode = "view") => setState({ type: "site", item, mode }),
      close,
    }),
    [close],
  );

  const title =
    state.type === "member"
      ? state.isNew
        ? "New member"
        : state.item.full_name || "Member"
      : state.type === "gallery"
        ? state.isNew
          ? state.scope === "bts"
            ? "New BTS photo"
            : state.scope === "member"
              ? "New member photo"
              : "New gallery item"
          : state.item.title || "Gallery item"
        : state.type === "program"
          ? state.isNew
            ? "New program"
            : state.item.title || "Program"
          : state.type === "distinctionType"
            ? state.isNew
              ? "New distinction type"
              : state.item.name || "Distinction type"
            : state.type === "faq"
              ? state.isNew
                ? "New FAQ"
                : "FAQ"
              : state.type === "about"
                ? state.isNew
                  ? "New about section"
                  : state.item.title || "About section"
                : state.type === "site"
                  ? "Site settings"
                  : "";

  return (
    <ContentModalsContext.Provider value={api}>
      {children}
      <Modal
        open={state.type !== "closed"}
        onClose={close}
        title={title}
        subtitle={
          state.type === "closed"
            ? undefined
            : "View, edit, or delete. Member-owned photos inherit author from the linked member."
        }
        wide
      >
        {state.type === "member" ? (
          <MemberEntityForm
            key={state.item.id}
            item={state.item}
            mode={state.mode}
            isNew={state.isNew}
            awardsLocked={state.awardsLocked}
            ownerAudience={state.ownerAudience}
            onSaved={handleSaved}
            onDeleted={handleDeleted}
          />
        ) : null}
        {state.type === "gallery" ? (
          <GalleryItemEntityForm
            key={state.item.id}
            item={state.item}
            mode={state.mode}
            isNew={state.isNew}
            scope={state.scope}
            ownerAudience={state.ownerAudience}
            onSaved={handleSaved}
            onDeleted={handleDeleted}
          />
        ) : null}
        {state.type === "program" ? (
          <ProgramEntityForm
            key={state.item.id}
            item={state.item}
            mode={state.mode}
            isNew={state.isNew}
            onSaved={handleSaved}
            onDeleted={handleDeleted}
          />
        ) : null}
        {state.type === "distinctionType" ? (
          <DistinctionTypeEntityForm
            key={state.item.id}
            item={state.item}
            mode={state.mode}
            isNew={state.isNew}
            onSaved={handleSaved}
            onDeleted={handleDeleted}
          />
        ) : null}
        {state.type === "faq" ? (
          <FaqEntityForm
            key={state.item.id}
            item={state.item}
            mode={state.mode}
            isNew={state.isNew}
            onSaved={handleSaved}
            onDeleted={handleDeleted}
          />
        ) : null}
        {state.type === "about" ? (
          <AboutEntityForm
            key={state.item.id}
            item={state.item}
            mode={state.mode}
            isNew={state.isNew}
            onSaved={handleSaved}
            onDeleted={handleDeleted}
          />
        ) : null}
        {state.type === "site" ? (
          <SiteEntityForm key="site" item={state.item} mode={state.mode} onSaved={handleSaved} />
        ) : null}
      </Modal>
    </ContentModalsContext.Provider>
  );
}

export function useContentModals() {
  const ctx = useContext(ContentModalsContext);
  if (!ctx) throw new Error("useContentModals must be used within ContentModalsProvider");
  return ctx;
}
