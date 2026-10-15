import { getDatabase } from "./database-singleton";
import type { SaveContact } from "../contact";

export const saveContact: SaveContact = async (submission) => {
  const { error } = await getDatabase().from("contacts").insert({
    name: submission.name,
    email: submission.email,
    message: submission.comment,
    receive_promotions: submission.marketing,
  });

  if (error) {
    throw error;
  }
};
