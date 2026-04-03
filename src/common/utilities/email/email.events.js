import { EventEmitter } from "events";
import { set } from "../../../database/redis/redis.service.js";
import { sendEmail } from "./sendEmail.js";
import { generateHash } from "../../hash/hash.js";

export let event = new EventEmitter();

event.on("verifyEmail", async (data) => {
  let { email, userName, subjectText } = data;
  let code = Math.floor(Math.random() * 10000);
  code = code.toString().padStart(4, 0);
  await set({
    key: `otp::${email}`,
    value: await generateHash(code),
    ttl: 60 * 5,
  });
  await sendEmail({
    to: email,
    subject: subjectText || "Verify Your Account",
    html: `<h1>Hello ${userName},</h1>
        <p>OTP: ${code}</p>
      `,
  });
});
