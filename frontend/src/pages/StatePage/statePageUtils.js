export const designationColors = {
  "State Coordinator": "warning",
  "Regional Head": "danger",
  "Centre Coordinator": "success",
};

export function formatDate(dateStr) {
  if (!dateStr) return { day: "—", month: "—" };
  const d = new Date(dateStr);
  return {
    day: d.toLocaleDateString("en-IN", { day: "2-digit" }),
    month: d.toLocaleDateString("en-IN", { month: "long", year: "numeric" }),
  };
}

export function to12h(time) {
  if (!time) return "";
  const [hStr, mStr] = time.split(":");
  let h = parseInt(hStr, 10);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${mStr} ${ampm}`;
}
