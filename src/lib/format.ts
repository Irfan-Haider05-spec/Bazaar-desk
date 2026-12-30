export const rupees = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;
export const day = (value: string) => new Date(value).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" });
