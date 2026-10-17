import { getDatabase } from "../../server/src/database/database-singleton";
import { saveContact } from "../../server/src/database/contacts";

jest.mock("../../server/src/database/database-singleton", () => ({
  getDatabase: jest.fn(),
}));

test("saves a contact to Supabase", async () => {
  const insert = jest.fn().mockResolvedValue({ error: null });
  const from = jest.fn().mockReturnValue({ insert });

  getDatabase.mockReturnValue({ from });

  await saveContact({
    name: "Customer",
    email: "customer@example.com",
    comment: "Hello",
    marketing: true,
  });

  expect(from).toHaveBeenCalledWith("contacts");
  expect(insert).toHaveBeenCalledWith({
    name: "Customer",
    email: "customer@example.com",
    message: "Hello",
    receive_promotions: true,
  });
});