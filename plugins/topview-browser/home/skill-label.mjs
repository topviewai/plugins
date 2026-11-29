/**
 * Display names for Skill picker/chip. Never leak a technical id as the label.
 */
export function skillDisplayLabel(item, unnamed = "Unnamed skill") {
  const id = item?.id == null ? "" : String(item.id).trim();
  const raw = [item?.title, item?.displayName, item?.name, item?.skillName].find(
    (value) => typeof value === "string" && value.trim(),
  );
  const label = raw ? raw.trim() : "";
  if (!label || (id && label === id)) return unnamed;
  return label;
}
