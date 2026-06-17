import type { OpenAPIV3 } from 'openapi-types';

const spec: OpenAPIV3.Document = {
  openapi: '3.0.3',
  info: {
    title: 'World Cup 2026 Simulator API',
    description:
      'REST API serving the 48 qualified teams, the 12 groups, and a tournament simulation engine for the FIFA World Cup 2026.',
    version: '1.0.0',
  },
  servers: [{ url: '/api', description: 'Local development' }],
  paths: {
    '/teams': {
      get: {
        summary: 'List all teams',
        description: 'Returns the 48 teams competing in the World Cup 2026.',
        operationId: 'getTeams',
        tags: ['Teams'],
        responses: {
          '200': {
            description: 'Array of teams',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/Team' } },
              },
            },
          },
        },
      },
    },
    '/teams/{id}': {
      get: {
        summary: 'Get a team by ID',
        operationId: 'getTeamById',
        tags: ['Teams'],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: 'arg' },
        ],
        responses: {
          '200': {
            description: 'A single team',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Team' } },
            },
          },
          '404': {
            description: 'Team not found',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Error' } },
            },
          },
        },
      },
    },
    '/groups': {
      get: {
        summary: 'List all groups',
        description: 'Returns the 12 groups (A–L), each with its four teams.',
        operationId: 'getGroups',
        tags: ['Groups'],
        responses: {
          '200': {
            description: 'Array of groups',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/Group' } },
              },
            },
          },
        },
      },
    },
    '/simulate': {
      get: {
        summary: 'Simulate the tournament',
        description:
          'Runs a full tournament simulation. Pass an optional seed for a reproducible result.',
        operationId: 'simulateTournamentGet',
        tags: ['Simulation'],
        parameters: [
          {
            name: 'seed',
            in: 'query',
            required: false,
            schema: { type: 'integer' },
            example: 2026,
          },
        ],
        responses: {
          '200': {
            description: 'The simulated tournament',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Simulation' } },
            },
          },
        },
      },
      post: {
        summary: 'Simulate the tournament',
        description: 'Runs a full tournament simulation from an optional seed in the request body.',
        operationId: 'simulateTournamentPost',
        tags: ['Simulation'],
        requestBody: {
          required: false,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { seed: { type: 'integer', example: 2026 } },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'The simulated tournament',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Simulation' } },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      Team: {
        type: 'object',
        required: ['id', 'name', 'code', 'flag', 'confederation', 'group', 'rating', 'host'],
        properties: {
          id: { type: 'string', example: 'arg' },
          name: { type: 'string', example: 'Argentina' },
          code: { type: 'string', example: 'ARG' },
          flag: { type: 'string', example: '🇦🇷' },
          confederation: {
            type: 'string',
            enum: ['UEFA', 'CONMEBOL', 'CONCACAF', 'CAF', 'AFC', 'OFC'],
          },
          group: { type: 'string', example: 'C' },
          rating: { type: 'integer', example: 92 },
          host: { type: 'boolean', example: false },
        },
      },
      Group: {
        type: 'object',
        required: ['group', 'teams'],
        properties: {
          group: { type: 'string', example: 'A' },
          teams: { type: 'array', items: { $ref: '#/components/schemas/Team' } },
        },
      },
      StandingRow: {
        type: 'object',
        properties: {
          teamId: { type: 'string' },
          played: { type: 'integer' },
          won: { type: 'integer' },
          drawn: { type: 'integer' },
          lost: { type: 'integer' },
          goalsFor: { type: 'integer' },
          goalsAgainst: { type: 'integer' },
          goalDifference: { type: 'integer' },
          points: { type: 'integer' },
        },
      },
      Simulation: {
        type: 'object',
        required: ['seed', 'groups', 'knockout', 'champion', 'runnerUp'],
        properties: {
          seed: { type: 'integer', example: 2026 },
          champion: { type: 'string', example: 'arg' },
          runnerUp: { type: 'string', example: 'fra' },
          groups: { type: 'array', items: { type: 'object' } },
          knockout: { type: 'array', items: { type: 'object' } },
        },
      },
      Error: {
        type: 'object',
        required: ['error'],
        properties: { error: { type: 'string', example: 'Team not found' } },
      },
    },
  },
};

export default spec;
