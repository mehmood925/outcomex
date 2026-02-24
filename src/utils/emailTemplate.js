const { generateEmailTemplate } = require('./helper');

const verificationEmailTemplate = ({
  verificationLink,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
}) =>
  generateEmailTemplate({
    name,
    description: `Thank you for your interest in OutcomesX, the marketplace for social impact. We're currently beta testing our platform--meaning we are limiting the number of users--to ensure you have a great experience on our platform.<br>
    But don't worry, your spot in line is secure! We'll notify you as soon as our we are fully operational; in the meantime, there are ways to stay engaged: <br>
    Follow us on <a href="https://www.linkedin.com/company/outcomesx" target="_blank">LinkedIn</a>: Get updates on our progress, learn from inspiring stories, and connect with other impact-driven individuals.<br>
    Keep up with our <a href="https://www.outcomesx.com/articles" target="_blank">articles</a> <a href="https://www.outcomesx.com/press-releases" target="_blank">press releases</a> <a href="https://www.outcomesx.com/blog" target="_blank">blog</a>: Dive deeper into the world of social outcomes, learn about impact measurement, and discover innovative solutions.<br>
    Share your thoughts: We value your feedback! Reach out to us at info@outcomesx.com with your ideas and suggestions.<br>
    We're excited to have you on board, and we can't wait to welcome you to OutcomesX!<br><br>
    Cheers, <br><br>
    The OutcomesX Team`,
    buttonLink: verificationLink,
    buttonText: 'Verify Email',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const forgetPasswordEmailTemplate = (
  name,
  forgetPasswordLink,
  baseUrl,
  storageConName,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description:
      "That's okay, it happens! Click on the button below to reset your password",
    buttonLink: forgetPasswordLink,
    buttonText: 'Reset Password',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const forgetPasswordAdminEmailTemplate = (
  name,
  forgetPasswordLink,
  baseUrl,
  storageConName,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description: `We have received a request to reset the password for your OutcomesX account. If you requested a password reset,<br>
      simply click the button below to create your new password.<br>
      <br>
      If you did not request this change, please message us immediately at info@outcomesx.com so that we can help further secure your account.<br>
      <br>
      The OutcomesX Team`,
    buttonLink: forgetPasswordLink,
    buttonText: 'Reset Password',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const userInvitationEmailTemplate = (
  // email,
  link,
  // title,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain
  // inviteeRole
) =>
  generateEmailTemplate({
    name,
    description: `You have been invited by your colleague to join the OutcomesX marketplace to source, buy and report on your social outcomes. To accept this invitation, please complete your profile here. For additional information, please feel free to reach out to us directly at help@outcomex.com.`,
    buttonLink: link,
    buttonText: 'Join',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const orgApprovalEmailTemplate = (
  link,
  title,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description: `We're excited to inform you that ${title} has been approved on OutcomesX! Start sourcing, planning and buying social outcomes now by logging into your account.`,
    buttonLink: link,
    buttonText: 'Login',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const orgRejectionEmailTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description: `Thank you for your interest in OutcomesX and for your commitment to supporting positive change.<br>
    As we are in the process of launching the site, we are currently testing the platform with beta users based on priority impact areas and regions. This will help us refine the platform for an optimal experience. Thus, your request has been put on hold for now.<br>
    We believe in the near future, OutcomesX will align well with your impact goals, and we encourage you to stay updated on our progress through our <a href="https://www.linkedin.com/company/outcomesx" target="_blank">LinkedIn page</a>. We'll be increasing access soon, and will be sure to let you know when we are accepting more users.<br>
    Thank you for your understanding, and we wish you continued success in your impact journey and look forward to working with you in the future.<br>
    Warmly,<br>
    The OutcomesX Team`,
    buttonLink: link,
    buttonText: 'Join',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const producerOrgOnboardingEmailTemplate = (
  title,
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description: `We're thrilled to invite ${title} to join the OutcomesX market! To start selling your social outcomes, please complete your account profile.<br>
      Once that is complete, the OutcomesX Team will conduct standard due diligence on your organization to meet our market operating guidelines.<br>
      This process typically takes 2-4 weeks, and we will notify you when the process is completed.<br>

      We look forward to working with you!<br>
      Best regards,<br>
      The OutcomesX Team`,
    buttonLink: link,
    buttonText: 'Join',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const buyerOrgOnboardingEmailTemplate = (
  title,
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description: `We're thrilled to invite ${title} to join the OutcomesX market! To start sourcing and buying social outcomes, please complete your account profile.<br> 
      Warmly, <br>
      The OutcomesX Team`,
    buttonLink: link,
    buttonText: 'Join',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const buyerTransactionInitiationEmailTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description: `Thank you for your purchase order on OutcomesX. We will reach out to you in the next 48 hours about completing this transaction. <br>
    All the best,<br>   
    OutcomesX Facilitation Team`,
    buttonLink: link,
    buttonText: '',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const buyerTransactionCancellationEmailTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description: `Your OutcomesX purchase order has been cancelled. If you have any questions, please reach out to us at info@outcomesx.com<br> 
    Best, <br>     
    The OutcomesX Team`,
    buttonLink: link,
    buttonText: 'View your transaction log',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const orgDisableEmailTemplate = (
  link,
  title,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description: `${title} has been disabled. For more information, reach out to info@outcomesx.com. <br>
    The OutcomesX Team`,
    buttonLink: link,
    buttonText: 'Join',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const buyerTransactionSettledEmailTemplate = (
  link,
  title,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  data
) => {
  const description = data
    .map((item) => `• ${item.units_purchased} outcomes from ${item.id}`)
    .join('<br>');

  return generateEmailTemplate({
    name,
    description: `Your OutcomesX purchase order has been fulfilled. Here are the outcomes:<br>${description}<br> 
      Outcomes have been transferred to ${title}'s account.<br> 
        Best, <br>     
        The OutcomesX Team`,
    buttonLink: link,
    buttonText: 'View your outcomes.',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });
};

const buyerOrgDiligenceExpireEmailTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description: `In order to meet our operating standards, we conduct due diligence on all buyers annually. As your due diligence has expired, you will be unable to purchase outcomes until updated diligence has been completed. The OutcomesX Team will be in touch with next steps, or feel free to reach out to us directly at info@outcomesx.com.<br> 
        Best, <br>     
        The OutcomesX Team`,
    buttonLink: link,
    buttonText: 'Join',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const orgDiligenceExpireEightWeeksEmailTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description: `In order to meet our operating standards, we conduct due diligence on all buyers annually. In eight weeks your DD will expire, so we will reach out to you in the coming days to update any your information.<br> 
          Best, <br>     
          The OutcomesX Team`,
    buttonLink: link,
    buttonText: 'Join',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const outcomesArchivedEmailTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  programs
) => {
  const description = programs
    .map((item) => `• ${item.units_purchased} outcomes from ${item.id}`)
    .join('<br>');

  return generateEmailTemplate({
    name,
    description: `Because the following outcomes were purchased more than one year ago, they have been archived:<br>${description}<br> 
          Best, <br>     
          The OutcomesX Team`,
    buttonLink: link,
    buttonText: 'View your outcomes.',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });
};

const outcomesTransferredInAccountEmailTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  data
) => {
  const description = data
    .map((item) => `• ${item.units_purchased} outcomes from ${item.id}`)
    .join('<br>');

  return generateEmailTemplate({
    name,
    description: `The following outcomes have been added to your account:<br>${description}<br> 
        Best, <br>     
        The OutcomesX Team`,
    buttonLink: link,
    buttonText: 'View your outcomes.',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });
};

const outcomesTransferredOutOfYourAccountEmailTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  data
) => {
  const description = data
    .map((item) => `• ${item.units_purchased} outcomes from ${item.id}`)
    .join('<br>');

  return generateEmailTemplate({
    name,
    description: `The following outcomes have been transferred out of your account:<br>${description}<br> 
        Best, <br>     
        The OutcomesX Team`,
    buttonLink: link,
    buttonText: 'View your outcomes.',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });
};

const producerOrganisationApprovalEmailTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description: `Congratulations! You've been approved and your outcomes are now live on the OutcomesX market. View and manage your outcomes here.`,
    buttonLink: link,
    buttonText: 'View your outcomes.',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const producerOrganisationRejectionEmailTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description: `Thank you for your interest in OutcomesX and for your commitment to supporting positive change.<br>
    As we are in the process of launching the site, we are currently testing the platform with beta users based on priority impact areas and regions. This will helps us refine the platform for an optimal experience.<br>
    As of now, your program or region does not align with these focus areas; however, we will be back in touch as soon as we expand our programmatic and regional focus. In the meantime, we encourage you to stay updated on our progress through our <a href="https://www.linkedin.com/company/outcomesx" target="_blank">LinkedIn page</a>.<br>
    Thank you for your understanding and patience in this early stage as we build out the marketplace, and we wish you continued success in your impact journey.<br>
    Warmly,<br>
    The OutcomesX Team`,
    buttonLink: link,
    buttonText: '',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const producerOrganisationDisableEmailTemplate = (
  link,
  title,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description: `${title} has been disabled. For more information, reach out to info@outcomesx.com. <br>
    The OutcomesX Team`,
    buttonLink: link,
    buttonText: '',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const producerOutcomesDelistAndFrozenEmailTemplate = (
  link,
  programId,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description: `The outcomes from ${programId} have been de-listed and frozen.  For more information, reach out to info@outcomesx.com.<br>
      The OutcomesX Team`,
    buttonLink: link,
    buttonText: '',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const producerInvitationEmailTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description: `You have been invited by your colleague to join the OutcomesX marketplace to sell your organization's social outcomes. To accept this invitation, please complete your profile. 
    For additional information, please feel free to reach out to us directly at info@outcomesx.com.<br>
    Best Regards,<br>
    The OutcomesX Team`,
    buttonLink: link,
    buttonText: 'Join',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const producerTransactionInitiatedEmailTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  noOfOutcomes,
  producerOrganisation,
  programId
) =>
  generateEmailTemplate({
    name,
    description: `Good news! There is a buyer interested in purchasing ${noOfOutcomes} outcome(s) from ${producerOrganisation}, ${programId}. These outcomes are being held and de-listed from the market as we work with you and the buyer to settle this purchase. 
    Please look out for communications from an OutcomesX Admin. Congratulations!<br>
    Best Regards,<br>
     The OutcomesX Team`,
    buttonLink: link,
    buttonText: '',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const producerTransactionSettledEmailTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  orderId
) =>
  generateEmailTemplate({
    name,
    description: `Purchase ${orderId} has been settled. See more information here.`,
    buttonLink: link,
    buttonText: 'View your transaction history',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const producerTransactionCancelledEmailTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  orderDate
) =>
  generateEmailTemplate({
    name,
    description: `The purchase order submitted on ${orderDate} has been cancelled. If you have any questions, please reach out to us at info@outcomesx.com`,
    buttonLink: link,
    buttonText: 'View your transaction history',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const producerOutcomesRelistingEmailTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  noOfOutcomes,
  programId
) =>
  generateEmailTemplate({
    name,
    description: `${noOfOutcomes} outcome(s) from ${programId} have been listed on the market.`,
    buttonLink: link,
    buttonText: 'Manage your outcomes',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const producerOutcomesTransferredInAccountEmailTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  noOfOutcomes,
  programId
) =>
  generateEmailTemplate({
    name,
    description: `${noOfOutcomes} outcome(s) from ${programId} have been restored to your account.`,
    buttonLink: link,
    buttonText: 'Manage your outcomes',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const producerOutcomesTransferredOutEmailTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  noOfOutcomes,
  programId
) =>
  generateEmailTemplate({
    name,
    description: `${noOfOutcomes} outcome(s) from ${programId} have been transferred out of your account.`,
    buttonLink: link,
    buttonText: 'Manage your outcomes',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const producerOrganisationDiligenceExpiredEightWeeks = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description: `In order to meet our operating standards, we conduct due diligence on all impact producers annually. In eight weeks your DD will expire, so we will reach out to you in the coming days to update any your information.<br> 
    Best regards,<br> 
    OutcomesX`,
    buttonLink: link,
    buttonText: '',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const producerOrganisationDiligenceExpired = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain
) =>
  generateEmailTemplate({
    name,
    description: `In order to meet our operating standards, we conduct due diligence on all producers annually. As your due diligence has expired, your outcomes will be de-listed on the market until the diligence is updated. The OutcomesX Team will be in touch with next steps, or feel free to reach out to us directly at info@outcomesx.com.<br> 
      Best,<br> 
      OutcomesX`,
    buttonLink: link,
    buttonText: '',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const producerOutcomesExpiredEightWeeks = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  programId
) =>
  generateEmailTemplate({
    name,
    description: `Our asset eligibility requirements only permit outcomes that have been delivered in the last two years to be listed on the market. Two years after the program end date, we automatically de-list those outcomes. Outcomes from ${programId} are scheduled to expire in eight weeks. Please return to Impact Genome and re-verify your outcomes from the most recently completed program cycle to continue to list these on the market.<br> 
      Best regards,<br> 
      OutcomesX`,
    buttonLink: link,
    buttonText: '',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const producerOutcomesExpired = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  programId
) =>
  generateEmailTemplate({
    name,
    description: `Our asset eligibility requirements only permit outcomes that have been delivered in the last two years to be listed on the market. Two years after the program end date, we automatically de-list those outcomes. As such, outcomes from ${programId} have  expired. Please return to Impact Genome and re-verify your outcomes from the most recently completed program cycle to re-list these on the market. Thanks for your continued interest.<br> 
        Best regards,<br> 
        OutcomesX`,
    buttonLink: link,
    buttonText: '',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const oxAdminAssignTaskTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  oxAdmin
) =>
  generateEmailTemplate({
    name,
    description: `${oxAdmin} has assigned you a Task.<br> 
    See details about this Task.`,
    buttonLink: link,
    buttonText: 'View Tasks',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const oxAdminOrderInitiatedTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  title
) =>
  generateEmailTemplate({
    name,
    description: `${title} has initated a purchase order.<br> 
    View purchase order.`,
    buttonLink: link,
    buttonText: 'View Tasks',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const oxAdminOrganisationActivationTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  title,
  userEmail
) =>
  generateEmailTemplate({
    name,
    description: `${userEmail} has completed their account set up. ${title} is now active.<br>`,
    buttonLink: link,
    buttonText: 'View Tasks',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const oxAdminOrganisationCreationTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  title
) =>
  generateEmailTemplate({
    name,
    description: `${title} has requested to sign up as a buyer.<br>`,
    buttonLink: link,
    buttonText: 'View Tasks',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const oxAdminProducerOrganisationExpirationTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  title
) =>
  generateEmailTemplate({
    name,
    description: `${title}'s diligence has expired. Their outcomes have been de-listed from the market. Please assign this Task and renew the diligence.`,
    buttonLink: link,
    buttonText: 'View Organization',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const oxAdminBuyerOrganisationExpirationTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  title
) =>
  generateEmailTemplate({
    name,
    description: `${title}'s diligence has expired. They no longer have permission to purchase outcomes. Please assign this Task and renew the diligence.`,
    buttonLink: link,
    buttonText: 'View Organization',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const oxAdminProducerOrganisationOutcomesExpirationTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  title
) =>
  generateEmailTemplate({
    name,
    description: `${title}'s needs to undergo diligence in the next 8 weeks, or their outcomes will be de-listed from the market. Please assign this Task and renew the diligence.`,
    buttonLink: link,
    buttonText: 'View Organization',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

const oxAdminBuyerOrganisationExpiringEightWeeksTemplate = (
  link,
  baseUrl,
  storageConName,
  name,
  domain,
  subDomain,
  title
) =>
  generateEmailTemplate({
    name,
    description: `${title}'s needs to undergo diligence in the next 8 weeks, or they will not be permitted to purchase outcomes. Please assign this Task and renew the diligence.`,
    buttonLink: link,
    buttonText: 'View Organization',
    baseUrl,
    storageConName,
    domain,
    subDomain,
  });

module.exports = {
  verificationEmailTemplate,
  forgetPasswordEmailTemplate,
  userInvitationEmailTemplate,
  orgApprovalEmailTemplate,
  orgRejectionEmailTemplate,
  buyerOrgOnboardingEmailTemplate,
  producerOrgOnboardingEmailTemplate,
  buyerTransactionInitiationEmailTemplate,
  buyerTransactionCancellationEmailTemplate,
  orgDisableEmailTemplate,
  buyerTransactionSettledEmailTemplate,
  buyerOrgDiligenceExpireEmailTemplate,
  orgDiligenceExpireEightWeeksEmailTemplate,
  outcomesArchivedEmailTemplate,
  outcomesTransferredInAccountEmailTemplate,
  outcomesTransferredOutOfYourAccountEmailTemplate,
  forgetPasswordAdminEmailTemplate,
  producerOrganisationApprovalEmailTemplate,
  producerOrganisationRejectionEmailTemplate,
  producerOrganisationDisableEmailTemplate,
  producerOutcomesDelistAndFrozenEmailTemplate,
  producerInvitationEmailTemplate,
  producerTransactionInitiatedEmailTemplate,
  producerTransactionSettledEmailTemplate,
  producerTransactionCancelledEmailTemplate,
  producerOutcomesRelistingEmailTemplate,
  producerOutcomesTransferredInAccountEmailTemplate,
  producerOutcomesTransferredOutEmailTemplate,
  producerOrganisationDiligenceExpiredEightWeeks,
  producerOrganisationDiligenceExpired,
  producerOutcomesExpiredEightWeeks,
  producerOutcomesExpired,
  oxAdminAssignTaskTemplate,
  oxAdminOrderInitiatedTemplate,
  oxAdminOrganisationActivationTemplate,
  oxAdminOrganisationCreationTemplate,
  oxAdminProducerOrganisationExpirationTemplate,
  oxAdminBuyerOrganisationExpirationTemplate,
  oxAdminProducerOrganisationOutcomesExpirationTemplate,
  oxAdminBuyerOrganisationExpiringEightWeeksTemplate,
};
