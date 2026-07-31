/**
 * Focused checks for member → gallery derivation helpers.
 * Run: node scripts/verify-member-gallery-mapping.mjs
 */
import assert from "node:assert/strict";

// Compile-free mirror of the pure helpers in src/lib/types.ts so CI can run
// without a TS test runner. Keep in sync with deriveGalleryItemFromMember /
// isVisibleOn / isPublicMemberPhoto / isMemberOwnedSection.

function isMemberOwnedSection(section) {
  return section === "portfolio" || section === "members";
}

function hasPlacement(item, placement) {
  return (item.placements ?? []).includes(placement);
}

function isVisibleOn(item, placement, member) {
  if (!hasPlacement(item, placement)) return false;
  if (placement === "behind_the_scenes") return item.section === "behind_the_scenes";
  if (placement === "hero") {
    if (item.section === "behind_the_scenes") return true;
    if (!isMemberOwnedSection(item.section)) return item.section === "hero";
    return Boolean(item.member_id && member?.active);
  }
  if (!isMemberOwnedSection(item.section) || !item.member_id) return false;
  return Boolean(member?.active);
}

function deriveGalleryItemFromMember(item, member) {
  if (!item.member_id || !isMemberOwnedSection(item.section)) {
    return {
      ...item,
      member_id: isMemberOwnedSection(item.section) ? item.member_id : undefined,
      member_kind: undefined,
    };
  }
  if (!member) {
    return { ...item, member_kind: undefined };
  }
  return {
    ...item,
    author: member.full_name,
    member_kind: member.kind,
  };
}

function isPublicMemberPhoto(item, member) {
  return isVisibleOn(item, "gallery", member);
}

function isBtsAdminItem(item) {
  return item.section === "behind_the_scenes";
}

// Author/kind derive from linked member
{
  const item = {
    id: "g1",
    section: "portfolio",
    title: "Street",
    author: "Stale Name",
    image_url: "/x.jpg",
    type: "wide",
    published: true,
    placements: ["gallery", "profile", "hero"],
    sort_order: 1,
    member_id: "m1",
  };
  const derived = deriveGalleryItemFromMember(item, {
    full_name: "Fresh Name",
    kind: "distinguished",
    active: true,
  });
  assert.equal(derived.author, "Fresh Name");
  assert.equal(derived.member_kind, "distinguished");
}

// Inactive member photos are not public
{
  const item = {
    id: "g2",
    section: "members",
    title: "Hidden",
    author: "X",
    image_url: "/y.jpg",
    type: "square",
    published: true,
    placements: ["gallery", "profile", "hero"],
    sort_order: 2,
    member_id: "m2",
  };
  assert.equal(isPublicMemberPhoto(item, { active: false }), false);
  assert.equal(isPublicMemberPhoto(item, { active: true }), true);
  assert.equal(isPublicMemberPhoto({ ...item, placements: [] }, { active: true }), false);
  assert.equal(isVisibleOn(item, "profile", { active: true }), true);
  assert.equal(isVisibleOn({ ...item, placements: ["profile"] }, "gallery", { active: true }), false);
}

// New member photos stay member-owned; BTS stays org-only
{
  const memberPhoto = {
    id: "g3",
    section: "portfolio",
    member_id: "m3",
    title: "New",
    author: "A",
    image_url: "/z.jpg",
    type: "wide",
    published: true,
    placements: ["gallery", "profile", "hero"],
    sort_order: 1,
  };
  const bts = {
    id: "g4",
    section: "behind_the_scenes",
    title: "Set",
    author: "IVAF Team",
    image_url: "/bts.jpg",
    type: "wide",
    published: true,
    placements: ["behind_the_scenes", "hero"],
    sort_order: 1,
  };
  assert.equal(isMemberOwnedSection(memberPhoto.section), true);
  assert.equal(isBtsAdminItem(bts), true);
  assert.equal(isPublicMemberPhoto(bts, { active: true }), false);
  const adminBtsOnly = [memberPhoto, bts].filter(isBtsAdminItem);
  assert.equal(adminBtsOnly.length, 1);
  assert.equal(adminBtsOnly[0].id, "g4");
}

// Member rename propagates without trusting stale author
{
  const photos = [
    {
      id: "g5",
      section: "portfolio",
      title: "One",
      author: "Old",
      image_url: "/1.jpg",
      type: "wide",
      published: true,
      sort_order: 1,
      member_id: "m5",
    },
    {
      id: "g6",
      section: "portfolio",
      title: "Two",
      author: "Old",
      image_url: "/2.jpg",
      type: "wide",
      published: true,
      sort_order: 2,
      member_id: "m5",
    },
  ];
  const member = { full_name: "Renamed Artist", kind: "member", active: true };
  const authors = photos.map((p) => deriveGalleryItemFromMember(p, member).author);
  assert.deepEqual(authors, ["Renamed Artist", "Renamed Artist"]);
}

console.log("verify-member-gallery-mapping: ok");
