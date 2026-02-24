const getAdminUsers = () => [
  {
    role: 'oxAdmin',
    type: 'oxAdmin',
    organisation: {
      id: '00000000-0000-0000-0000-000000000000',
      title: 'OutcomesX',
      description: null,
      is_deleted: false,
    },
    is_verified: true,
    is_deleted: false,
    terms_accepted: true,
    name: 'Sandi Boga',
    email: 'sboga@impactgenome.com',
    password: 'Passwordis000$',
    status: 'active',
  },
];

module.exports = { getAdminUsers };
