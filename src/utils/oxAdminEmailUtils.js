const {
  oxAdminAssignTaskTemplate,
  oxAdminOrderInitiatedTemplate,
  oxAdminOrganisationActivationTemplate,
  oxAdminOrganisationCreationTemplate,
  oxAdminBuyerOrganisationExpirationTemplate,
  oxAdminProducerOrganisationExpirationTemplate,
  oxAdminProducerOrganisationOutcomesExpirationTemplate,
  oxAdminBuyerOrganisationExpiringEightWeeksTemplate,
} = require('./emailTemplate');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');
const EmailService = require('./sendEmail');
const {
  BASE_URL,
  STORAGE_CONTAINER_NAME,
  ASSIGN_TASK_SUBJECT,
  OUTCOMESX_SUB_DOMAIN,
  OXADMIN_ORDER_INITIATED_SUBJECT,
  ORGANISATION_ACTIVE_SUBJECT,
  ORGANISATION_SETUP_SUBJECT,
  NODE_ENV,
  FRONT_END_URL,
  OUTCOMESX_PROD_URL,
  OXADMIN_ORGANISATION_DILIGENCE_EXPIRED,
  OXADMIN_ORGANISATION_EXPIRING_EIGHT_WEEKS_SUBJECT,
  OXADMIN_OUTCOMES_EXPIRING_EIGHT_WEEKS_SUBJECT,
} = require('../constant/constants');

class OXAdminEmailUtils {
  static compileSubDomain(origin) {
    if (origin.includes('-')) {
      return origin.split('-')[0].replace('https://', '');
    }
    return origin.split('.')[0].replace('https://', '');
  }

  static compileEmails(users) {
    return [...new Set(users.map((user) => user.email))];
  }

  static async getDomainAndSubDomain(url) {
    const origin = url.replace('https://', '');
    const subDomain = OXAdminEmailUtils.compileSubDomain(origin);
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

  static sendOxAdminTaskAssignmentEmail(assigneeEmail, url, oxAdmin) {
    return new Promise((resolve, reject) => {
      OXAdminEmailUtils.getDomainAndSubDomain(url)
        .then((domainAndSubDomain) => {
          EmailService.sendEmail(
            assigneeEmail,
            ASSIGN_TASK_SUBJECT,
            oxAdminAssignTaskTemplate(
              `${domainAndSubDomain.origin}/dashboard`,
              domainAndSubDomain.baseUrl,
              domainAndSubDomain.storageConName,
              assigneeEmail,
              domainAndSubDomain.domain,
              OUTCOMESX_SUB_DOMAIN,
              oxAdmin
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

  static sendOxAdminTranactionInitiatedEmail(oxAdminsEmails, url, title) {
    return new Promise((resolve, reject) => {
      OXAdminEmailUtils.getDomainAndSubDomain(url)
        .then(async (domainAndSubDomain) => {
          try {
            const emailPromises = oxAdminsEmails.map((assigneeEmail) =>
              EmailService.sendEmail(
                assigneeEmail,
                OXADMIN_ORDER_INITIATED_SUBJECT,
                oxAdminOrderInitiatedTemplate(
                  `${domainAndSubDomain.origin}/dashboard`,
                  domainAndSubDomain.baseUrl,
                  domainAndSubDomain.storageConName,
                  assigneeEmail,
                  domainAndSubDomain.domain,
                  OUTCOMESX_SUB_DOMAIN,
                  title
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

  static sendOxAdminOrganisationUserAdditionEmail(
    oxAdminsEmails,
    url,
    title,
    userEmail
  ) {
    return new Promise((resolve, reject) => {
      OXAdminEmailUtils.getDomainAndSubDomain(url)
        .then(async (domainAndSubDomain) => {
          try {
            const emailPromises = oxAdminsEmails.map((email) =>
              EmailService.sendEmail(
                email,
                ORGANISATION_ACTIVE_SUBJECT,
                oxAdminOrganisationActivationTemplate(
                  `${domainAndSubDomain.origin}/organisation-management`,
                  domainAndSubDomain.baseUrl,
                  domainAndSubDomain.storageConName,
                  email,
                  domainAndSubDomain.domain,
                  OUTCOMESX_SUB_DOMAIN,
                  title,
                  userEmail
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

  static async fetchUrl() {
    const env = await getSecretFromKeyVault(NODE_ENV);
    let url;
    if (env !== 'prod') {
      url = await getSecretFromKeyVault(FRONT_END_URL);
    } else {
      url = await getSecretFromKeyVault(OUTCOMESX_PROD_URL);
    }
    return url;
  }

  static sendOxAdminOrganisationSetupEmail(oxAdminsEmails, url, title) {
    return new Promise((resolve, reject) => {
      OXAdminEmailUtils.getDomainAndSubDomain(url)
        .then(async (domainAndSubDomain) => {
          try {
            const emailPromises = oxAdminsEmails.map((email) =>
              EmailService.sendEmail(
                email,
                ORGANISATION_SETUP_SUBJECT,
                oxAdminOrganisationCreationTemplate(
                  `${domainAndSubDomain.origin}/dashboard`,
                  domainAndSubDomain.baseUrl,
                  domainAndSubDomain.storageConName,
                  email,
                  domainAndSubDomain.domain,
                  OUTCOMESX_SUB_DOMAIN,
                  title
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

  static sendOxAdminBuyerOrganisationExpirationEmail(
    oxAdminsEmails,
    url,
    title
  ) {
    return new Promise((resolve, reject) => {
      OXAdminEmailUtils.getDomainAndSubDomain(url)
        .then(async (domainAndSubDomain) => {
          try {
            const emailPromises = oxAdminsEmails.map((email) =>
              EmailService.sendEmail(
                email,
                OXADMIN_ORGANISATION_DILIGENCE_EXPIRED,
                oxAdminBuyerOrganisationExpirationTemplate(
                  `${domainAndSubDomain.origin}/organisation-management`,
                  domainAndSubDomain.baseUrl,
                  domainAndSubDomain.storageConName,
                  email,
                  domainAndSubDomain.domain,
                  OUTCOMESX_SUB_DOMAIN,
                  title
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

  static sendOxAdminProducerOrganisationExpirationEmail(
    oxAdminsEmails,
    url,
    title
  ) {
    return new Promise((resolve, reject) => {
      OXAdminEmailUtils.getDomainAndSubDomain(url)
        .then(async (domainAndSubDomain) => {
          try {
            const emailPromises = oxAdminsEmails.map((email) =>
              EmailService.sendEmail(
                email,
                OXADMIN_ORGANISATION_DILIGENCE_EXPIRED,
                oxAdminProducerOrganisationExpirationTemplate(
                  `${domainAndSubDomain.origin}/organisation-management`,
                  domainAndSubDomain.baseUrl,
                  domainAndSubDomain.storageConName,
                  email,
                  domainAndSubDomain.domain,
                  OUTCOMESX_SUB_DOMAIN,
                  title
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

  static sendOxAdminProducerOrganisationOutcomesExpirationEmail(
    oxAdminsEmails,
    url,
    title
  ) {
    return new Promise((resolve, reject) => {
      OXAdminEmailUtils.getDomainAndSubDomain(url)
        .then(async (domainAndSubDomain) => {
          try {
            const emailPromises = oxAdminsEmails.map((email) =>
              EmailService.sendEmail(
                email,
                OXADMIN_OUTCOMES_EXPIRING_EIGHT_WEEKS_SUBJECT,
                oxAdminProducerOrganisationOutcomesExpirationTemplate(
                  `${domainAndSubDomain.origin}/organisation-management`,
                  domainAndSubDomain.baseUrl,
                  domainAndSubDomain.storageConName,
                  email,
                  domainAndSubDomain.domain,
                  OUTCOMESX_SUB_DOMAIN,
                  title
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

  static sendOxAdminProducerOrganisationExpiringEightWeeksEmail(
    oxAdminsEmails,
    url,
    title
  ) {
    return new Promise((resolve, reject) => {
      OXAdminEmailUtils.getDomainAndSubDomain(url)
        .then(async (domainAndSubDomain) => {
          try {
            const emailPromises = oxAdminsEmails.map((email) =>
              EmailService.sendEmail(
                email,
                OXADMIN_ORGANISATION_EXPIRING_EIGHT_WEEKS_SUBJECT,
                oxAdminProducerOrganisationOutcomesExpirationTemplate(
                  `${domainAndSubDomain.origin}/organisation-management`,
                  domainAndSubDomain.baseUrl,
                  domainAndSubDomain.storageConName,
                  email,
                  domainAndSubDomain.domain,
                  OUTCOMESX_SUB_DOMAIN,
                  title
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

  static sendOxAdminBuyerOrganisationExpiringEightWeeksEmail(
    oxAdminsEmails,
    url,
    title
  ) {
    return new Promise((resolve, reject) => {
      OXAdminEmailUtils.getDomainAndSubDomain(url)
        .then(async (domainAndSubDomain) => {
          try {
            const emailPromises = oxAdminsEmails.map((email) =>
              EmailService.sendEmail(
                email,
                OXADMIN_ORGANISATION_EXPIRING_EIGHT_WEEKS_SUBJECT,
                oxAdminBuyerOrganisationExpiringEightWeeksTemplate(
                  `${domainAndSubDomain.origin}/organisation-management`,
                  domainAndSubDomain.baseUrl,
                  domainAndSubDomain.storageConName,
                  email,
                  domainAndSubDomain.domain,
                  OUTCOMESX_SUB_DOMAIN,
                  title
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
}

module.exports = OXAdminEmailUtils;
