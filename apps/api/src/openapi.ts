const secured = [{ sessionCookie: [] }];
const paginationParams: object[] = [
  { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
  { name: 'pageSize', in: 'query', schema: { type: 'integer', minimum: 1, default: 20 } },
];
const pathParam = (name: string) => ({ name, in: 'path', required: true, schema: { type: 'string' } });
const body = (schema: string) => ({ required: true, content: { 'application/json': { schema: { $ref: `#/components/schemas/${schema}` } } } });
const response = (description: string) => ({ description, content: { 'application/json': { schema: { type: 'object', additionalProperties: true } } } });

/** OpenAPI 3.0 contract for the Residence Crystal HTTP API. */
export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Residence Crystal API',
    version: '1.0.0',
    description:
      'API for authentication, property and user administration, and administrative action requests. Authenticated endpoints use the session cookie returned by login.',
  },
  servers: [{ url: '/', description: 'Current server' }],
  tags: [
    { name: 'Health' },
    { name: 'Authentication' },
    { name: 'Users' },
    { name: 'Properties' },
    { name: 'Property users' },
    { name: 'Assignments' },
    { name: 'Administrative action requests' },
  ],
  paths: {
    '/api/v1/health': {
      get: {
        tags: ['Health'], summary: 'Check API health', responses: {
          '200': { description: 'API is running', content: { 'application/json': { schema: { $ref: '#/components/schemas/Health' } } } },
        },
      },
    },
    '/api/v1/auth/login': {
      post: { tags: ['Authentication'], summary: 'Sign in', description: 'Creates a session and returns a session cookie.', requestBody: body('LoginRequest'), responses: { '200': response('Signed in'), '400': response('Invalid request'), '401': response('Invalid credentials'), '429': response('Too many requests') } },
    },
    '/api/v1/auth/logout': {
      post: { tags: ['Authentication'], summary: 'Sign out', security: secured, responses: { '200': response('Signed out'), '401': response('Authentication required') } },
    },
    '/api/v1/auth/me': {
      get: { tags: ['Authentication'], summary: 'Get current user', security: secured, responses: { '200': response('Current user'), '401': response('Authentication required') } },
    },
    '/api/v1/auth/accept-invitation': {
      post: { tags: ['Authentication'], summary: 'Accept an invitation', requestBody: body('AcceptInvitationRequest'), responses: { '200': response('Invitation accepted'), '400': response('Invalid or expired invitation'), '429': response('Too many requests') } },
    },
    '/api/v1/auth/change-password': {
      post: { tags: ['Authentication'], summary: 'Change current password', security: secured, requestBody: body('ChangePasswordRequest'), responses: { '200': response('Password changed'), '400': response('Invalid request'), '401': response('Authentication required') } },
    },
    '/api/v1/users': {
      post: { tags: ['Users'], summary: 'Create user', security: secured, requestBody: body('CreateUserRequest'), responses: { '201': response('User created'), '400': response('Invalid request'), '401': response('Authentication required'), '403': response('Administrator access required') } },
      get: { tags: ['Users'], summary: 'List users', security: secured, parameters: paginationParams.concat([{ name: 'search', in: 'query', schema: { type: 'string' } }, { name: 'role', in: 'query', schema: { $ref: '#/components/schemas/Role' } }, { name: 'status', in: 'query', schema: { type: 'string', enum: ['ACTIVE', 'BLOCKED'] } }, { name: 'includeDeleted', in: 'query', schema: { type: 'boolean' } }]), responses: { '200': response('Users page'), '401': response('Authentication required'), '403': response('Administrator access required') } },
    },
    '/api/v1/users/{userId}': {
      parameters: [pathParam('userId')],
      get: { tags: ['Users'], summary: 'Get user', security: secured, responses: { '200': response('User'), '401': response('Authentication required'), '403': response('Administrator access required'), '404': response('User not found') } },
      patch: { tags: ['Users'], summary: 'Update user', security: secured, requestBody: body('UpdateUserRequest'), responses: { '200': response('User updated'), '400': response('Invalid request'), '401': response('Authentication required'), '403': response('Administrator access required'), '404': response('User not found') } },
      delete: { tags: ['Users'], summary: 'Soft delete user', security: secured, responses: { '200': response('User deleted'), '401': response('Authentication required'), '403': response('Administrator access required'), '404': response('User not found') } },
    },
    '/api/v1/users/{userId}/block': { patch: { tags: ['Users'], summary: 'Block user', security: secured, parameters: [pathParam('userId')], responses: { '200': response('User blocked'), '401': response('Authentication required'), '403': response('Administrator access required') } } },
    '/api/v1/users/{userId}/unblock': { patch: { tags: ['Users'], summary: 'Unblock user', security: secured, parameters: [pathParam('userId')], responses: { '200': response('User unblocked'), '401': response('Authentication required'), '403': response('Administrator access required') } } },
    '/api/v1/properties': {
      post: { tags: ['Properties'], summary: 'Create property', security: secured, requestBody: body('CreatePropertyRequest'), responses: { '201': response('Property created'), '400': response('Invalid request'), '401': response('Authentication required'), '403': response('Administrator access required') } },
      get: { tags: ['Properties'], summary: 'List properties', security: secured, parameters: paginationParams.concat([{ name: 'search', in: 'query', schema: { type: 'string' } }, { name: 'status', in: 'query', schema: { type: 'string', enum: ['ACTIVE', 'BLOCKED'] } }]), responses: { '200': response('Properties page'), '401': response('Authentication required') } },
    },
    '/api/v1/properties/{propertyId}': {
      parameters: [pathParam('propertyId')],
      get: { tags: ['Properties'], summary: 'Get property', security: secured, responses: { '200': response('Property'), '401': response('Authentication required'), '404': response('Property not found') } },
      delete: { tags: ['Properties'], summary: 'Soft delete property', security: secured, responses: { '200': response('Property deleted'), '401': response('Authentication required'), '403': response('Administrator access required') } },
    },
    '/api/v1/properties/{propertyId}/block': { patch: { tags: ['Properties'], summary: 'Block property', security: secured, parameters: [pathParam('propertyId')], responses: { '200': response('Property blocked'), '401': response('Authentication required'), '403': response('Administrator access required') } } },
    '/api/v1/properties/{propertyId}/unblock': { patch: { tags: ['Properties'], summary: 'Unblock property', security: secured, parameters: [pathParam('propertyId')], responses: { '200': response('Property unblocked'), '401': response('Authentication required'), '403': response('Administrator access required') } } },
    '/api/v1/properties/{propertyId}/users': {
      parameters: [pathParam('propertyId')],
      post: { tags: ['Property users'], summary: 'Create property user', security: secured, requestBody: body('CreatePropertyUserRequest'), responses: { '201': response('Property user created'), '400': response('Invalid request'), '401': response('Authentication required'), '403': response('Property owner or administrator required') } },
      get: { tags: ['Property users'], summary: 'List property users', security: secured, parameters: paginationParams.concat([{ name: 'role', in: 'query', schema: { $ref: '#/components/schemas/Role' } }, { name: 'status', in: 'query', schema: { type: 'string', enum: ['ACTIVE', 'BLOCKED'] } }]), responses: { '200': response('Property users page'), '401': response('Authentication required'), '403': response('Property owner or administrator required') } },
    },
    '/api/v1/properties/{propertyId}/users/{userId}': { parameters: [pathParam('propertyId'), pathParam('userId')], get: { tags: ['Property users'], summary: 'Get property user', security: secured, responses: { '200': response('Property user'), '401': response('Authentication required'), '403': response('Property owner or administrator required'), '404': response('User not found') } }, delete: { tags: ['Property users'], summary: 'Remove property user', security: secured, responses: { '200': response('Property user removed'), '401': response('Authentication required'), '403': response('Property owner or administrator required') } } },
    '/api/v1/properties/{propertyId}/users/{userId}/block': { patch: { tags: ['Property users'], summary: 'Block property user', security: secured, parameters: [pathParam('propertyId'), pathParam('userId')], responses: { '200': response('Property user blocked'), '401': response('Authentication required'), '403': response('Property owner or administrator required') } } },
    '/api/v1/properties/{propertyId}/users/{userId}/unblock': { patch: { tags: ['Property users'], summary: 'Unblock property user', security: secured, parameters: [pathParam('propertyId'), pathParam('userId')], responses: { '200': response('Property user unblocked'), '401': response('Authentication required'), '403': response('Property owner or administrator required') } } },
    '/api/v1/properties/{propertyId}/assignments': {
      parameters: [pathParam('propertyId')],
      post: { tags: ['Assignments'], summary: 'Assign user to property', security: secured, requestBody: body('AssignUserRequest'), responses: { '200': response('User assigned'), '400': response('Invalid request'), '401': response('Authentication required'), '403': response('Property owner or administrator required') } },
      get: { tags: ['Assignments'], summary: 'List property assignments', security: secured, parameters: paginationParams.concat([{ name: 'role', in: 'query', schema: { $ref: '#/components/schemas/Role' } }, { name: 'status', in: 'query', schema: { type: 'string', enum: ['ACTIVE', 'BLOCKED'] } }]), responses: { '200': response('Assignments page'), '401': response('Authentication required'), '403': response('Property owner or administrator required') } },
    },
    '/api/v1/properties/{propertyId}/assignments/{userId}': { delete: { tags: ['Assignments'], summary: 'Remove property assignment', security: secured, parameters: [pathParam('propertyId'), pathParam('userId')], responses: { '200': response('Assignment removed'), '401': response('Authentication required'), '403': response('Property owner or administrator required') } } },
    '/api/v1/admin-action-requests': {
      post: { tags: ['Administrative action requests'], summary: 'Create administrative action request', security: secured, requestBody: body('AdminActionRequest'), responses: { '201': response('Request created'), '400': response('Invalid request'), '401': response('Authentication required'), '403': response('Administrator access required') } },
      get: { tags: ['Administrative action requests'], summary: 'List administrative action requests', security: secured, parameters: paginationParams.concat([{ name: 'status', in: 'query', schema: { type: 'string', enum: ['PENDING', 'APPROVED', 'REJECTED'] } }]), responses: { '200': response('Requests page'), '401': response('Authentication required'), '403': response('Administrator access required') } },
    },
    '/api/v1/admin-action-requests/{requestId}': { get: { tags: ['Administrative action requests'], summary: 'Get administrative action request', security: secured, parameters: [pathParam('requestId')], responses: { '200': response('Request'), '401': response('Authentication required'), '403': response('Administrator access required'), '404': response('Request not found') } } },
    '/api/v1/admin-action-requests/{requestId}/approve': { patch: { tags: ['Administrative action requests'], summary: 'Approve request', security: secured, parameters: [pathParam('requestId')], responses: { '200': response('Request approved'), '401': response('Authentication required'), '403': response('Administrator access required') } } },
    '/api/v1/admin-action-requests/{requestId}/reject': { patch: { tags: ['Administrative action requests'], summary: 'Reject request', security: secured, parameters: [pathParam('requestId')], responses: { '200': response('Request rejected'), '401': response('Authentication required'), '403': response('Administrator access required') } } },
  },
  components: {
    securitySchemes: { sessionCookie: { type: 'apiKey', in: 'cookie', name: 'connect.sid', description: 'Session cookie set by POST /api/v1/auth/login.' } },
    schemas: {
      Health: { type: 'object', properties: { status: { type: 'string', example: 'ok' }, application: { type: 'string', example: 'Residence Crystal API' } } },
      Role: { type: 'string', enum: ['SUPER_ADMIN', 'ADMIN', 'PROPERTY_OWNER', 'MANAGER', 'STAFF', 'RESIDENT'] },
      LoginRequest: { type: 'object', required: ['email', 'password'], properties: { email: { type: 'string', format: 'email' }, password: { type: 'string', minLength: 1 } } },
      AcceptInvitationRequest: { type: 'object', required: ['token', 'password'], properties: { token: { type: 'string', minLength: 16 }, password: { type: 'string', minLength: 8, maxLength: 128 } } },
      ChangePasswordRequest: { type: 'object', required: ['currentPassword', 'newPassword'], properties: { currentPassword: { type: 'string' }, newPassword: { type: 'string', minLength: 8, maxLength: 128 } } },
      CreateUserRequest: { type: 'object', required: ['firstName', 'lastName', 'email', 'role'], properties: { firstName: { type: 'string', minLength: 1, maxLength: 100 }, lastName: { type: 'string', minLength: 1, maxLength: 100 }, email: { type: 'string', format: 'email', maxLength: 255 }, phoneNumber: { type: 'string', nullable: true }, role: { $ref: '#/components/schemas/Role' }, password: { type: 'string', minLength: 8, maxLength: 128 } } },
      UpdateUserRequest: { type: 'object', properties: { firstName: { type: 'string', minLength: 1, maxLength: 100 }, lastName: { type: 'string', minLength: 1, maxLength: 100 }, phoneNumber: { type: 'string', nullable: true }, role: { $ref: '#/components/schemas/Role' } } },
      CreatePropertyRequest: { type: 'object', required: ['name'], properties: { name: { type: 'string', minLength: 1, maxLength: 150 }, address: { type: 'string', nullable: true, maxLength: 255 }, city: { type: 'string', nullable: true, maxLength: 100 }, country: { type: 'string', minLength: 2, maxLength: 2, default: 'CM' }, timezone: { type: 'string', default: 'Africa/Douala' }, currency: { type: 'string', minLength: 3, maxLength: 3, default: 'XAF' } } },
      CreatePropertyUserRequest: { $ref: '#/components/schemas/CreateUserRequest' },
      AssignUserRequest: { type: 'object', required: ['userId'], properties: { userId: { type: 'string' } } },
      AdminActionRequest: { type: 'object', required: ['targetUserId', 'action'], properties: { targetUserId: { type: 'string' }, action: { type: 'string', enum: ['BLOCK_USER', 'SOFT_DELETE_USER'] }, reason: { type: 'string', maxLength: 500 } } },
    },
  },
} as const;

