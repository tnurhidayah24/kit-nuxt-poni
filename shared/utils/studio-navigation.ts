type Field = string | number | boolean;

export function listValue(raw: unknown, initial: Field, choices?: readonly string[]): Field {
  if (typeof raw !== "string" || raw.length > 150 || (choices && !choices.includes(raw)))
    return initial;
  if (typeof initial === "number")
    return /^[1-9]\d{0,5}$/.test(raw) ? Number(raw) : initial;
  if (typeof initial === "boolean") return raw === "true";
  return raw;
}

export function sessionAction(authorized: boolean, dirty: boolean, saving: boolean) {
  if (authorized) return "continue";
  return dirty || saving ? "preserve" : "login";
}

// Index into enabled options only. -1 represents the search field.
export function optionFocus(key: string, current: number, count: number, searchable: boolean) {
  if (!count) return -1;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  if (key === "ArrowUp") {
    if (current === 0 && searchable) return -1;
    return current > 0 ? current - 1 : count - 1;
  }
  return (current + 1) % count;
}
