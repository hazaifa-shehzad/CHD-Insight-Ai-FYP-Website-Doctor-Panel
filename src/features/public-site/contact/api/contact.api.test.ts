import axios from "axios";
import { expect, it, vi } from "vitest";

import { submitContact } from "./contact.api";
import { CONTACT_FORM_DEFAULT_VALUES } from "../constants/contact.constants";

it("never reports a message as sent while no contact service is connected", async () => {
  const post = vi.spyOn(axios, "post");
  await expect(submitContact(CONTACT_FORM_DEFAULT_VALUES)).rejects.toThrow("was not sent");
  expect(post).not.toHaveBeenCalled();
});
