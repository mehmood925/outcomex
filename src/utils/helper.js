const generateEmailTemplate = ({
  name,
  description,
  buttonLink,
  buttonText,
  baseUrl,
  storageConName,
  domain,
  subDomain,
}) => {
  let imageUrl;
  if (subDomain) {
    imageUrl = `<img src="https://${baseUrl}/${storageConName}/${subDomain}-email-logo.jpg" alt="Logo" width="280" style="display: block; margin-bottom: 20px;">`;
  } else {
    imageUrl = `<img src="https://${baseUrl}/${storageConName}/${domain}-email-logo.jpg" alt="Logo" width="280" style="display: block; margin-bottom: 20px;">`;
  }

  let buttonHtml = '';
  if (buttonLink) {
    buttonHtml = `
      <div style="text-align: center; margin-top: 32px;">
        <a href="https://${buttonLink}" class="verify-button" target="_blank" style="border-radius: 36px;padding: 18px 40px; text-decoration: none; background-color: #000; color: #fff; text-align: center; display: inline-block;">${buttonText}</a>
      </div>
    `;
  }

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>OTP Verification</title>
      <style>
        @media only screen and (max-width: 600px) {
          .container {
            width: 100% !important;
            margin: auto !important;
          }
          .verify-button {
            padding: 15px 30px !important;
            font-size: 14px !important;
          }
          .wrapper{
            box-shadow: rgba(0, 0, 0, 0.35) 0px 5px 15px;
          }
        }
      </style>
    </head>
    <body style="font-family: 'Inter', sans-serif; margin: 0; padding: 0; background-color: #ffffff;">
      <table class="container" role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto;">
        <tr>
          <td style="padding: 20px;" align="center">
            <table class="wrapper" role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #ffffff; padding: 20px; border-radius: 8px; border: 1px solid #F5F7FA;">
              <tr>
                <td align="left">
                  ${imageUrl}
                </td>
              </tr>
              <tr>
                <td>
                  <div style="padding: 0; display: block;">
                    <p style="margin-bottom: 16px;">Dear ${name},</p>
                    <p style="line-height: 25px; display: block; margin: 0 0 1.2em;">${description}</p>
                    ${buttonHtml} <!-- Include the button HTML conditionally -->
                    <p style="font-size: 14px; margin-top: 50px; line-height: 25px;">If you have any questions, or think this was done in error, please let us know at <a href="mailto:info@outcomesx.com">info@outcomesx.com</a>.</p>
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
};

module.exports = {
  generateEmailTemplate,
};
