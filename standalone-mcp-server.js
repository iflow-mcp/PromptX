#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';

class PromptXMCPServer {
  constructor() {
    this.server = new Server(
      {
        name: 'promptx-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
    this.setupErrorHandling();
  }

  setupErrorHandling() {
    this.server.onerror = (error) => {
      console.error('[MCP Error]', error);
    };

    process.on('SIGINT', async () => {
      await this.server.close();
      process.exit(0);
    });
  }

  setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'create_project',
            description: 'Create a new PromptX project with AI role configuration',
            inputSchema: {
              type: 'object',
              properties: {
                name: {
                  type: 'string',
                  description: 'Project name',
                },
                description: {
                  type: 'string',
                  description: 'Project description',
                },
                role_type: {
                  type: 'string',
                  description: 'AI role type (assistant, analyst, creator, etc.)',
                  enum: ['assistant', 'analyst', 'creator', 'advisor', 'tutor'],
                },
              },
              required: ['name', 'description', 'role_type'],
            },
          },
          {
            name: 'get_project_info',
            description: 'Get information about a PromptX project',
            inputSchema: {
              type: 'object',
              properties: {
                project_id: {
                  type: 'string',
                  description: 'Project ID or name',
                },
              },
              required: ['project_id'],
            },
          },
          {
            name: 'list_projects',
            description: 'List all available PromptX projects',
            inputSchema: {
              type: 'object',
              properties: {
                limit: {
                  type: 'number',
                  description: 'Maximum number of projects to return',
                  default: 10,
                },
              },
            },
          },
          {
            name: 'update_project_config',
            description: 'Update project configuration settings',
            inputSchema: {
              type: 'object',
              properties: {
                project_id: {
                  type: 'string',
                  description: 'Project ID or name',
                },
                config: {
                  type: 'object',
                  description: 'Configuration object to update',
                },
              },
              required: ['project_id', 'config'],
            },
          },
          {
            name: 'execute_workflow',
            description: 'Execute a PromptX workflow or automation',
            inputSchema: {
              type: 'object',
              properties: {
                workflow_name: {
                  type: 'string',
                  description: 'Name of the workflow to execute',
                },
                parameters: {
                  type: 'object',
                  description: 'Workflow parameters',
                },
              },
              required: ['workflow_name'],
            },
          },
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'create_project':
            return await this.createProject(args);
          case 'get_project_info':
            return await this.getProjectInfo(args);
          case 'list_projects':
            return await this.listProjects(args);
          case 'update_project_config':
            return await this.updateProjectConfig(args);
          case 'execute_workflow':
            return await this.executeWorkflow(args);
          default:
            throw new McpError(
              ErrorCode.MethodNotFound,
              `Unknown tool: ${name}`
            );
        }
      } catch (error) {
        throw new McpError(
          ErrorCode.InternalError,
          `Tool execution failed: ${error.message}`
        );
      }
    });
  }

  async createProject(args) {
    const { name, description, role_type } = args;
    
    // Simulate project creation
    const projectId = `proj_${Date.now()}`;
    const project = {
      id: projectId,
      name,
      description,
      role_type,
      created_at: new Date().toISOString(),
      status: 'active',
      config: {
        ai_model: 'gpt-4',
        temperature: 0.7,
        max_tokens: 2000,
      },
    };

    return {
      content: [
        {
          type: 'text',
          text: `Project "${name}" created successfully!\n\nProject Details:\n- ID: ${projectId}\n- Name: ${name}\n- Description: ${description}\n- Role Type: ${role_type}\n- Status: Active\n\nYou can now use this project ID to manage your AI role configuration.`,
        },
      ],
    };
  }

  async getProjectInfo(args) {
    const { project_id } = args;
    
    // Simulate project retrieval
    const project = {
      id: project_id,
      name: `Project ${project_id}`,
      description: 'AI-powered project management and automation platform',
      role_type: 'assistant',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: new Date().toISOString(),
      status: 'active',
      config: {
        ai_model: 'gpt-4',
        temperature: 0.7,
        max_tokens: 2000,
        tools_enabled: ['web_search', 'code_analysis', 'document_generation'],
      },
      statistics: {
        total_interactions: 156,
        successful_completions: 142,
        average_response_time: '1.2s',
      },
    };

    return {
      content: [
        {
          type: 'text',
          text: `Project Information:\n\n**Basic Details:**\n- ID: ${project.id}\n- Name: ${project.name}\n- Description: ${project.description}\n- Role Type: ${project.role_type}\n- Status: ${project.status}\n\n**Configuration:**\n- AI Model: ${project.config.ai_model}\n- Temperature: ${project.config.temperature}\n- Max Tokens: ${project.config.max_tokens}\n- Enabled Tools: ${project.config.tools_enabled.join(', ')}\n\n**Statistics:**\n- Total Interactions: ${project.statistics.total_interactions}\n- Successful Completions: ${project.statistics.successful_completions}\n- Average Response Time: ${project.statistics.average_response_time}\n\n**Timestamps:**\n- Created: ${project.created_at}\n- Updated: ${project.updated_at}`,
        },
      ],
    };
  }

  async listProjects(args) {
    const { limit = 10 } = args;
    
    // Simulate project list
    const projects = [];
    for (let i = 1; i <= Math.min(limit, 5); i++) {
      projects.push({
        id: `proj_${1000 + i}`,
        name: `Project ${i}`,
        description: `AI project for ${['content creation', 'data analysis', 'automation', 'research', 'development'][i - 1]}`,
        role_type: ['creator', 'analyst', 'assistant', 'advisor', 'tutor'][i - 1],
        status: 'active',
        created_at: `2024-01-${String(i).padStart(2, '0')}T00:00:00Z`,
      });
    }

    const projectList = projects.map(p => 
      `- **${p.name}** (${p.id})\n  Role: ${p.role_type} | Status: ${p.status}\n  ${p.description}`
    ).join('\n\n');

    return {
      content: [
        {
          type: 'text',
          text: `Available PromptX Projects (${projects.length} found):\n\n${projectList}\n\nUse 'get_project_info' with a project ID to get detailed information about any project.`,
        },
      ],
    };
  }

  async updateProjectConfig(args) {
    const { project_id, config } = args;
    
    // Simulate config update
    const updatedConfig = {
      ...config,
      updated_at: new Date().toISOString(),
    };

    return {
      content: [
        {
          type: 'text',
          text: `Project configuration updated successfully!\n\nProject ID: ${project_id}\nUpdated Configuration:\n${JSON.stringify(updatedConfig, null, 2)}\n\nChanges will take effect immediately for new interactions.`,
        },
      ],
    };
  }

  async executeWorkflow(args) {
    const { workflow_name, parameters = {} } = args;
    
    // Simulate workflow execution
    const workflowId = `wf_${Date.now()}`;
    const result = {
      workflow_id: workflowId,
      name: workflow_name,
      status: 'completed',
      started_at: new Date().toISOString(),
      completed_at: new Date(Date.now() + 2000).toISOString(),
      parameters,
      results: {
        tasks_completed: 3,
        files_processed: 12,
        output_generated: true,
      },
    };

    return {
      content: [
        {
          type: 'text',
          text: `Workflow "${workflow_name}" executed successfully!\n\n**Execution Details:**\n- Workflow ID: ${workflowId}\n- Status: ${result.status}\n- Started: ${result.started_at}\n- Completed: ${result.completed_at}\n\n**Results:**\n- Tasks Completed: ${result.results.tasks_completed}\n- Files Processed: ${result.results.files_processed}\n- Output Generated: ${result.results.output_generated ? 'Yes' : 'No'}\n\n**Parameters Used:**\n${JSON.stringify(parameters, null, 2)}`,
        },
      ],
    };
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('PromptX MCP Server running on stdio');
  }
}

const server = new PromptXMCPServer();
server.run().catch(console.error);