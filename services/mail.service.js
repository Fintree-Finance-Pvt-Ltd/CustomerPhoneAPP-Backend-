import nodemailer from "nodemailer";

// ===============================
//  CREATE TRANSPORTER

console.log("Initializing mail transporter...");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "wecarefintree@gmail.com",      // authenticated Gmail
    pass: "onvhfgqqnaygmtsu",              // App Password
  },
});

// ===============================
//  VERIFY SMTP ON SERVER START

transporter.verify((error) => {
  if (error) {
    console.error(" SMTP VERIFY FAILED");
    console.error("ERROR:", error.message);
  } else {
    console.log(" SMTP READY – Email service connected");
    console.log("Using email: wecarefintree@gmail.com");
  }
});

// ===============================
//  SEND SUPPORT EMAIL

export const sendSupportEmail = async ({ name, email, message, lan }) => {
  console.log(" Preparing to send support email...");
  console.log(" Customer Name:", name);
  console.log(" Customer Email:", email);

  try {
    const info = await transporter.sendMail({
      //  FROM name from DB, email from authenticated Gmail
      from: `${name} <${email}>`,

      //  Support inbox
      to: "Wecare@FintreeFinance.com",

      // Reply goes to customer
      replyTo: email,

      subject: `Support Request from ${name}`,

      html: `
        <h3>New Support Request</h3>
        <p><b>Customer Name:</b> ${name}</p>
        <p><b>Customer Email:</b> ${email}</p>
        <p><b>Customer Lan:</b> ${lan}</p>
        <hr/>
        <p><b>Message:</b></p>
        <p>${message}</p>
      `,
    });

    console.log(" EMAIL SENT SUCCESSFULLY");
    console.log(" Message ID:", info.messageId);
    console.log(" Accepted By:", info.accepted);

    return info;
  } catch (error) {
    console.error(" EMAIL SEND FAILED");
    console.error(" ERROR MESSAGE:", error.message);
    throw error;
  }
};
