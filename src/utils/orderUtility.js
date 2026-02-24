const CustomError = require('./error');
const ERROR_CODES = require('../constant/errorMessages');
const { BUYER_USER_TYPE, SELLER_USER_TYPE } = require('../constant/constants');
const ProgramService = require('../service/program');
const OrganisationService = require('../service/organisation');

async function validatePrograms({ program }) {
  const unassigned = [];
  if (program.length === 0)
    throw new CustomError(ERROR_CODES.MUST_BE_ATLEAST_ONE_PROGRAM);
  if (new Set(program.map((obj) => obj.id)).size !== program.length)
    throw new CustomError(ERROR_CODES.PROGRAMS_MUST_NOT_REPEAT);
  let programOrgIds = await Promise.all(
    program.map(async ({ id }) => {
      const pgm = await ProgramService.getByIndex('id', id);
      if (pgm.organisation.id) return pgm.organisation.id;
      unassigned.push(pgm.id);
      return null;
    })
  );
  programOrgIds = programOrgIds.filter((item) => item !== null);
  if (programOrgIds.length > 0 && new Set(programOrgIds).size !== 1) {
    throw new CustomError(ERROR_CODES.PROGRAMS_MUST_BELONG_TO_ONE_ORG);
  }
  return { programOrgId: programOrgIds[0], unassigned };
}

async function validateNormalOrder({ requestBody, programOrgId }) {
  const { fromOrg, toOrg } = requestBody;
  const toOrganisation = await OrganisationService.getByIndex('id', toOrg);
  if (toOrganisation.type === SELLER_USER_TYPE)
    throw new CustomError(ERROR_CODES.TO_ORG_MUST_BE_BUYER_IN_NORMAL_TRANSFER);
  const fromOrganisation = await OrganisationService.getByIndex('id', fromOrg);
  if (fromOrganisation.type === BUYER_USER_TYPE)
    throw new CustomError(
      ERROR_CODES.FROM_ORG_MUST_BE_SELLER_IN_NORMAL_TRANSFER
    );
  if (programOrgId) {
    const fromOrganisationPgm = await OrganisationService.getByIndex(
      'id',
      programOrgId
    );
    if (fromOrganisationPgm.id !== fromOrganisation.id)
      throw new CustomError(ERROR_CODES.FROM_ORG_NOT_MATCHED);
  }
  return {
    id: fromOrganisation.id,
    title: fromOrganisation.title,
    description: fromOrganisation.description,
    is_deleted: fromOrganisation.is_deleted,
  };
}

async function validateReverseOrder({ requestBody, programOrgId }) {
  const { fromOrg, toOrg } = requestBody;
  const toOrganisation = await OrganisationService.getByIndex(
    'id',
    programOrgId
  );
  if (toOrganisation.type === BUYER_USER_TYPE)
    throw new CustomError(
      ERROR_CODES.TO_ORG_MUST_BE_SELLER_IN_REVERSE_TRANSFER
    );
  const fromOrganisation = await OrganisationService.getByIndex('id', fromOrg);
  if (fromOrganisation.type === SELLER_USER_TYPE)
    throw new CustomError(
      ERROR_CODES.FROM_ORG_MUST_BE_BUYER_IN_REVERSE_TRANSFER
    );
  if (toOrg !== programOrgId)
    throw new CustomError(
      ERROR_CODES.IN_REVERSE_ORDER_TO_ORG_AND_PROGRAMS_MUST_SAME
    );
  return true;
}

module.exports = {
  validatePrograms,
  validateNormalOrder,
  validateReverseOrder,
};
