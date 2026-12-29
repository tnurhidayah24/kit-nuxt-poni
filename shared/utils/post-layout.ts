export const postLayoutOptions = [
  { value: 2, label: "Left Sidebar", position: "left" },
  { value: 3, label: "Default", position: "default" },
  { value: 1, label: "Right Sidebar", position: "right" },
] as const;

export function getPostLayout(layout: number) {
  return postLayoutOptions.find((option) => option.value === layout) ?? postLayoutOptions[1];
}
