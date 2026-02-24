const {
  producerOrganisationApprovalEmailTemplate,
  producerOrganisationRejectionEmailTemplate,
  producerOrganisationDisableEmailTemplate,
  producerOrgOnboardingEmailTemplate,
  producerOutcomesDelistAndFrozenEmailTemplate,
  producerTransactionInitiatedEmailTemplate,
  producerTransactionSettledEmailTemplate,
  producerTransactionCancelledEmailTemplate,
  producerOutcomesRelistingEmailTemplate,
  producerOutcomesTransferredInAccountEmailTemplate,
  producerOutcomesTransferredOutEmailTemplate,
  producerOutcomesExpiredEightWeeks,
  producerOutcomesExpired,
  producerOrganisationDiligenceExpired,
  producerOrganisationDiligenceExpiredEightWeeks,
} = require('./emailTemplate');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');
const EmailService = require('./sendEmail');
const {
  BASE_URL,
  STORAGE_CONTAINER_NAME,
  FRONT_END_URL,
  ORGANISATION_APPROVAL_SUBJECT,
  ORGANISATION_DISABLE_SUBJECT,
  ORGANISATION_REJECTION_SUBJECT,
  PRODUCER_ONBOARDING_SUBJECT,
  OUTCOMESX_SUB_DOMAIN,
  OUTCOMES_STATUS_SUBJECT,
  PRODUCER_TRANSACTION_INITIATION_SUBJECT,
  PRODUCER_TRANSACTION_SETTLED_SUBJECT,
  PRODUCER_TRANSACTION_CANELLATION_SUBJECT,
  PRODUCER_OUTCOMES_RELISTED,
  OUTCOMES_TRANSFERRED_OUT_OF_ACCOUNT,
  OUTCOMES_TRANSFERRED_IN_ACCOUNT,
  OUTCOMES_EXPIRE_EIGHT_WEEKS_SUBJECT,
  OUTCOMES_EXPIRED_SUBJECT,
  SELLER_DILIGENCE_EXPIRED,
  DILIGENCE_EXPIRED_EIGHT_WEEKS,
} = require('../constant/constants');

const { generateTokenInHourTime } = require('./jwt');

class ProducerEmailUtils {
  static compileUniqueInvitees(invitees) {
    return [...new Set(invitees)];
  }

  static compileOrganisationInvitees(orgUsers) {
    return [...new Set(orgUsers.map((user) => user.email))];
  }

  static compileSubDomain(origin) {
    if (origin.includes('-')) {
      return origin.split('-')[0].replace('https://', '');
    }
    return origin.split('.')[0].replace('https://', '');
  }

  static async getInvitationUrl() {
    return `${await getSecretFromKeyVault(FRONT_END_URL)}/verify-invitation`;
  }

  static async getDomainAndSubDomain(req) {
    const reqOrigin = req.get('origin') || req.get('host');
    const origin = reqOrigin.replace('https://', '');
    const subDomain = ProducerEmailUtils.compileSubDomain(origin);
    const domain = null;
    const baseUrl = await getSecretFromKeyVault(BASE_URL);
    const storageConName = await getSecretFromKeyVault(STORAGE_CONTAINER_NAME);
    return {
      domain,
      subDomain,
      baseUrl,
      storageConName,
      origin,
    };
  }

  static async getDomainAndSubDomainForCronJobs(url) {
    const origin = url.replace('https://', '');
    const subDomain = ProducerEmailUtils.compileSubDomain(origin);
    const domain = null;
    const baseUrl = await getSecretFromKeyVault(BASE_URL);
    const storageConName = await getSecretFromKeyVault(STORAGE_CONTAINER_NAME);
    return {
      domain,
      subDomain,
      baseUrl,
      storageConName,
      origin,
    };
  }

  static sendProducerOrganisationApprovalEmail(invitees, req) {
    return new Promise((resolve, reject) => {
      ProducerEmailUtils.getDomainAndSubDomain(req)
        .then(async (domainAndSubDomain) => {
          const outcomesManagement = `${domainAndSubDomain.origin}/outcomes-management`;
          const emailPromises = invitees.map(async (inviteeEmail) =>
            EmailService.sendEmail(
              inviteeEmail,
              ORGANISATION_APPROVAL_SUBJECT,
              producerOrganisationApprovalEmailTemplate(
                outcomesManagement,
                domainAndSubDomain.baseUrl,
                domainAndSubDomain.storageConName,
                inviteeEmail,
                domainAndSubDomain.domain,
                OUTCOMESX_SUB_DOMAIN
              )
            )
          );
          await Promise.all(emailPromises);
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static sendProducerOrganisationRejectionEmail(invitees, req) {
    return new Promise((resolve, reject) => {
      ProducerEmailUtils.getDomainAndSubDomain(req)
        .then(async (domainAndSubDomain) => {
          const emailPromises = invitees.map(async (inviteeEmail) =>
            EmailService.sendEmail(
              inviteeEmail,
              ORGANISATION_REJECTION_SUBJECT,
              producerOrganisationRejectionEmailTemplate(
                '',
                domainAndSubDomain.baseUrl,
                domainAndSubDomain.storageConName,
                inviteeEmail,
                domainAndSubDomain.domain,
                OUTCOMESX_SUB_DOMAIN
              )
            )
          );
          await Promise.all(emailPromises);
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static sendProducerOrganisationDisableEmail(users, req, title) {
    return new Promise((resolve, reject) => {
      ProducerEmailUtils.getDomainAndSubDomain(req)
        .then(async (domainAndSubDomain) => {
          try {
            const emailPromises = users.map(async (email) =>
              EmailService.sendEmail(
                email,
                `${title} ${ORGANISATION_DISABLE_SUBJECT}`,
                producerOrganisationDisableEmailTemplate(
                  '',
                  title,
                  domainAndSubDomain.baseUrl,
                  domainAndSubDomain.storageConName,
                  email,
                  domainAndSubDomain.domain,
                  OUTCOMESX_SUB_DOMAIN
                )
              )
            );
            await Promise.all(emailPromises);
            resolve();
          } catch (error) {
            reject(error);
          }
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static sendProducerOrgOnboardingEmail(inviteeEmail, req) {
    return new Promise((resolve, reject) => {
      ProducerEmailUtils.getDomainAndSubDomain(req)
        .then(async (domainAndSubDomain) => {
          const inviteeRole = 'seller';
          const verificationToken = await generateTokenInHourTime(
            {
              invitedById: req.headers.loggedUser.id,
              invitedByRole: req.headers.loggedUser.role,
              inviteeRole,
              inviteeEmail,
            },
            '100y'
          );
          const verificationUrl = await ProducerEmailUtils.getInvitationUrl();
          const inviteUrl = `${verificationUrl}?token=${verificationToken}&role=${inviteeRole}&navigateUrl=${domainAndSubDomain.origin}`;
          EmailService.sendEmail(
            inviteeEmail,
            PRODUCER_ONBOARDING_SUBJECT,
            producerOrgOnboardingEmailTemplate(
              req.body.organisationName,
              inviteUrl,
              domainAndSubDomain.baseUrl,
              domainAndSubDomain.storageConName,
              inviteeEmail,
              domainAndSubDomain.domain,
              OUTCOMESX_SUB_DOMAIN
            )
          );
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static sendProducerOutcomesDelistAndFrozenEmail(sellerEmail, req, programId) {
    return new Promise((resolve, reject) => {
      ProducerEmailUtils.getDomainAndSubDomain(req)
        .then((domainAndSubDomain) =>
          EmailService.sendEmail(
            sellerEmail,
            OUTCOMES_STATUS_SUBJECT,
            producerOutcomesDelistAndFrozenEmailTemplate(
              '',
              programId,
              domainAndSubDomain.baseUrl,
              domainAndSubDomain.storageConName,
              sellerEmail,
              domainAndSubDomain.domain,
              OUTCOMESX_SUB_DOMAIN
            )
          )
        )
        .then(() => {
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static sendProducerTransactionInitiatedEmail(
    sellerEmail,
    req,
    programId,
    noOfOutcomes,
    producerOrganisation
  ) {
    return new Promise((resolve, reject) => {
      ProducerEmailUtils.getDomainAndSubDomain(req)
        .then((domainAndSubDomain) =>
          EmailService.sendEmail(
            sellerEmail,
            PRODUCER_TRANSACTION_INITIATION_SUBJECT,
            producerTransactionInitiatedEmailTemplate(
              '',
              domainAndSubDomain.baseUrl,
              domainAndSubDomain.storageConName,
              sellerEmail,
              domainAndSubDomain.domain,
              OUTCOMESX_SUB_DOMAIN,
              noOfOutcomes,
              producerOrganisation,
              programId
            )
          )
        )
        .then(() => {
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static sendProducerTransactionSettledEmail(sellerEmail, req, orderId) {
    return new Promise((resolve, reject) => {
      ProducerEmailUtils.getDomainAndSubDomain(req)
        .then(async (domainAndSubDomain) => {
          const transactionHitory = `${domainAndSubDomain.origin}/transaction-history`;
          EmailService.sendEmail(
            sellerEmail,
            PRODUCER_TRANSACTION_SETTLED_SUBJECT,
            producerTransactionSettledEmailTemplate(
              transactionHitory,
              domainAndSubDomain.baseUrl,
              domainAndSubDomain.storageConName,
              sellerEmail,
              domainAndSubDomain.domain,
              OUTCOMESX_SUB_DOMAIN,
              orderId
            )
          );
        })
        .then(() => {
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static sendProducerTransactionCancelledEmail(sellerEmail, req, orderDate) {
    return new Promise((resolve, reject) => {
      ProducerEmailUtils.getDomainAndSubDomain(req)
        .then(async (domainAndSubDomain) => {
          const transactionHitory = `${domainAndSubDomain.origin}/transaction-history`;
          EmailService.sendEmail(
            sellerEmail,
            PRODUCER_TRANSACTION_CANELLATION_SUBJECT,
            producerTransactionCancelledEmailTemplate(
              transactionHitory,
              domainAndSubDomain.baseUrl,
              domainAndSubDomain.storageConName,
              sellerEmail,
              domainAndSubDomain.domain,
              OUTCOMESX_SUB_DOMAIN,
              orderDate
            )
          );
        })
        .then(() => {
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static sendProducerOutcomesRelistingEmail(
    sellerEmail,
    req,
    noOfOutcomes,
    programId
  ) {
    return new Promise((resolve, reject) => {
      ProducerEmailUtils.getDomainAndSubDomain(req)
        .then((domainAndSubDomain) => {
          const outcomesManagement = `${domainAndSubDomain.origin}/outcomes-management`;
          EmailService.sendEmail(
            sellerEmail,
            PRODUCER_OUTCOMES_RELISTED,
            producerOutcomesRelistingEmailTemplate(
              outcomesManagement,
              domainAndSubDomain.baseUrl,
              domainAndSubDomain.storageConName,
              sellerEmail,
              domainAndSubDomain.domain,
              OUTCOMESX_SUB_DOMAIN,
              noOfOutcomes,
              programId
            )
          );
        })
        .then(() => {
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static sendProducerOutcomesTransferredInAccountEmail(
    sellerEmail,
    url,
    noOfOutcomes,
    programId
  ) {
    return new Promise((resolve, reject) => {
      ProducerEmailUtils.getDomainAndSubDomainForCronJobs(url)
        .then((domainAndSubDomain) => {
          const outcomesManagement = `${domainAndSubDomain.origin}/outcomes-management`;
          EmailService.sendEmail(
            sellerEmail,
            OUTCOMES_TRANSFERRED_IN_ACCOUNT,
            producerOutcomesTransferredInAccountEmailTemplate(
              outcomesManagement,
              domainAndSubDomain.baseUrl,
              domainAndSubDomain.storageConName,
              sellerEmail,
              domainAndSubDomain.domain,
              OUTCOMESX_SUB_DOMAIN,
              noOfOutcomes,
              programId
            )
          );
        })
        .then(() => {
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static sendProducerOutcomesTransferredOutEmail(
    sellerEmail,
    url,
    noOfOutcomes,
    programId
  ) {
    return new Promise((resolve, reject) => {
      ProducerEmailUtils.getDomainAndSubDomainForCronJobs(url)
        .then((domainAndSubDomain) => {
          const outcomesManagement = `${domainAndSubDomain.origin}/outcomes-management`;
          EmailService.sendEmail(
            sellerEmail,
            OUTCOMES_TRANSFERRED_OUT_OF_ACCOUNT,
            producerOutcomesTransferredOutEmailTemplate(
              outcomesManagement,
              domainAndSubDomain.baseUrl,
              domainAndSubDomain.storageConName,
              sellerEmail,
              domainAndSubDomain.domain,
              OUTCOMESX_SUB_DOMAIN,
              noOfOutcomes,
              programId
            )
          );
        })
        .then(() => {
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static sendProducerOutcomesExpiredEightWeeksEmail(
    sellerEmails,
    url,
    programId
  ) {
    return new Promise((resolve, reject) => {
      ProducerEmailUtils.getDomainAndSubDomainForCronJobs(url)
        .then((domainAndSubDomain) => {
          const emailPromises = sellerEmails.map((sellerEmail) =>
            EmailService.sendEmail(
              sellerEmail,
              OUTCOMES_EXPIRE_EIGHT_WEEKS_SUBJECT,
              producerOutcomesExpiredEightWeeks(
                '',
                domainAndSubDomain.baseUrl,
                domainAndSubDomain.storageConName,
                sellerEmail,
                domainAndSubDomain.domain,
                OUTCOMESX_SUB_DOMAIN,
                programId
              )
            )
          );
          return Promise.all(emailPromises);
        })
        .then(() => {
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static sendProducerOutcomesExpiredEmail(sellerEmails, url, programId) {
    return new Promise((resolve, reject) => {
      ProducerEmailUtils.getDomainAndSubDomainForCronJobs(url)
        .then((domainAndSubDomain) => {
          const emailPromises = sellerEmails.map((sellerEmail) =>
            EmailService.sendEmail(
              sellerEmail,
              OUTCOMES_EXPIRED_SUBJECT,
              producerOutcomesExpired(
                '',
                domainAndSubDomain.baseUrl,
                domainAndSubDomain.storageConName,
                sellerEmail,
                domainAndSubDomain.domain,
                OUTCOMESX_SUB_DOMAIN,
                programId
              )
            )
          );
          return Promise.all(emailPromises);
        })
        .then(() => {
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static sendProducerOrganisationExpiredEmails(sellerEmails, url) {
    return new Promise((resolve, reject) => {
      ProducerEmailUtils.getDomainAndSubDomainForCronJobs(url)
        .then((domainAndSubDomain) => {
          const emailPromises = sellerEmails.map((sellerEmail) =>
            EmailService.sendEmail(
              sellerEmail,
              SELLER_DILIGENCE_EXPIRED,
              producerOrganisationDiligenceExpired(
                '',
                domainAndSubDomain.baseUrl,
                domainAndSubDomain.storageConName,
                sellerEmail,
                domainAndSubDomain.domain,
                OUTCOMESX_SUB_DOMAIN
              )
            )
          );
          return Promise.all(emailPromises);
        })
        .then(() => {
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static sendProducerOrganisationExpiredEightWeeksEmails(sellerEmails, url) {
    return new Promise((resolve, reject) => {
      ProducerEmailUtils.getDomainAndSubDomainForCronJobs(url)
        .then((domainAndSubDomain) => {
          const emailPromises = sellerEmails.map((sellerEmail) =>
            EmailService.sendEmail(
              sellerEmail,
              DILIGENCE_EXPIRED_EIGHT_WEEKS,
              producerOrganisationDiligenceExpiredEightWeeks(
                '',
                domainAndSubDomain.baseUrl,
                domainAndSubDomain.storageConName,
                sellerEmail,
                domainAndSubDomain.domain,
                OUTCOMESX_SUB_DOMAIN
              )
            )
          );
          return Promise.all(emailPromises);
        })
        .then(() => {
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }
}

module.exports = ProducerEmailUtils;
