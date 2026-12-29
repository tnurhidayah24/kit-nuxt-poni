export default defineEventHandler(() => ({
  id: "mock-admin",
  display_name: "Admin Demo",
  email: "admin@example.com",
  role: "admin",
  email_verified: true,
  has_password: true,
  providers: ["email"],
}));
