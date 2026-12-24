const emailTemplate = ({ title, message, code }) => `
  <div style="background-color:#f4f6f9;padding:32px 16px;font-family:'Segoe UI',Arial,sans-serif;">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.08);">
      <div style="background:linear-gradient(135deg,#0d6efd,#0a58ca);padding:24px;text-align:center;">
        <h1 style="margin:0;color:#ffffff;font-size:22px;letter-spacing:0.5px;">Ecommerce App</h1>
      </div>
      <div style="padding:28px 24px;text-align:center;">
        <h2 style="margin:0 0 12px;color:#111827;font-size:20px;">${title}</h2>
        <p style="margin:0 0 24px;color:#4b5563;font-size:15px;line-height:1.6;">${message}</p>
        ${
          code
            ? `<div style="display:inline-block;background:#f0f7ff;border:2px dashed #0d6efd;border-radius:10px;padding:14px 28px;margin-bottom:24px;">
                 <span style="font-size:30px;letter-spacing:8px;font-weight:700;color:#0d6efd;">${code}</span>
               </div>`
            : ""
        }
        <p style="margin:0;color:#9ca3af;font-size:12px;">This message was sent automatically, please do not reply.</p>
      </div>
    </div>
  </div>
`;

module.exports = emailTemplate;
