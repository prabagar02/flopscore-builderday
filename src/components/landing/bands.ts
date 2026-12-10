export const BANDS = [
  { name: "Flaky", min: 300, max: 559, color: "#B5473C" },
  { name: "Shaky", min: 560, max: 659, color: "#D98B3A" },
  { name: "Decent", min: 660, max: 724, color: "#E6C84F" },
  { name: "Reliable", min: 725, max: 759, color: "#A6D94A" },
  { name: "Legendary", min: 760, max: 850, color: "#C9F65A" },
] as const;
export const bandFor = (v: number) => BANDS.find((b) => v >= b.min && v <= b.max) ?? BANDS[0];
