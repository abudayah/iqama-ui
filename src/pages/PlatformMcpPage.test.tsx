import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PlatformMcpPage } from './PlatformMcpPage';
import { fetchMcpSetup, type McpSetupInfo } from '../services/platform-service';
import { setBaseUrl } from '../store/config-store';

vi.mock('../services/platform-service', () => ({
  fetchMcpSetup: vi.fn(),
}));

const mockSetupReady: McpSetupInfo = {
  configured: true,
  tokenStatus: 'ready',
  endpointPath: '/api/v1/mcp',
  transport: 'streamable-http',
  authMethods: ['Authorization: Bearer <MCP_SUPERADMIN_TOKEN>'],
  rateLimitPerMin: 120,
  writeTenantScope: { masjidId: 1, name: 'Masjid al-Hidayah' },
  readTools: [
    {
      name: 'get_schedule',
      access: 'read',
      description: 'Inspect computed Azan and Iqama times.',
    },
  ],
  writeTools: [
    {
      name: 'set_qiyam_config',
      access: 'write',
      description: 'Set Ramadan Qiyam time for Masjid al-Hidayah.',
    },
  ],
  prompts: [
    {
      name: 'this-weeks-schedule',
      title: "This Week's Schedule (Fri–Thu)",
      description: 'Show this Friday–Thursday Azan & Iqama times',
    },
  ],
  setupGuides: {
    envVarName: 'MCP_SUPERADMIN_TOKEN',
    minTokenLength: 32,
    tokenGenerationCommand: 'openssl rand -hex 32',
    claudeCodeCommand:
      'claude mcp add --transport http iqama-engine <API_BASE_URL>/api/v1/mcp --header "Authorization: Bearer <MCP_SUPERADMIN_TOKEN>"',
    claudeDesktopConfig: {
      mcpServers: {
        'iqama-engine': {
          command: 'npx',
          args: [
            '-y',
            'mcp-remote',
            '<API_BASE_URL>/api/v1/mcp',
            '--header',
            'Authorization: Bearer <MCP_SUPERADMIN_TOKEN>',
          ],
        },
      },
    },
    claudeProjectName: 'Masjid al-Hidayah Schedule',
    claudeProjectSystemPrompt: 'Always present schedules in 12-hour Markdown tables.',
  },
};

describe('PlatformMcpPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setBaseUrl('https://api.masjid.example.com');
  });

  it('shows simplified Imam guide by default and collapses advanced technical setup', async () => {
    vi.mocked(fetchMcpSetup).mockResolvedValue(mockSetupReady);
    const user = userEvent.setup();

    render(<PlatformMcpPage />);

    await waitFor(() => {
      expect(screen.getByText('How to use Claude with Iqama')).toBeInTheDocument();
    });

    // Imam-facing guide and starter prompts are immediately visible
    expect(screen.getByText('/this-weeks-schedule')).toBeInTheDocument();
    expect(
      screen.getByText('Always present schedules in 12-hour Markdown tables.'),
    ).toBeInTheDocument();

    // Token status banner and technical details are hidden by default when ready
    expect(screen.queryByText('Token configured & ready')).not.toBeInTheDocument();
    expect(screen.queryByText('openssl rand -hex 32')).not.toBeInTheDocument();
    expect(screen.queryByText('get_schedule')).not.toBeInTheDocument();

    // Expanding advanced setup reveals token status, endpoint, configs, and tools
    await user.click(
      screen.getByRole('button', { name: /Advanced \/ Technical setup/i }),
    );
    expect(screen.getByText('Token configured & ready')).toBeInTheDocument();
    expect(
      screen.getAllByText('https://api.masjid.example.com/api/v1/mcp').length,
    ).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('openssl rand -hex 32')).toBeInTheDocument();
    expect(screen.getByText(/"mcp-remote"/)).toBeInTheDocument();
    expect(screen.getByText('get_schedule')).toBeInTheDocument();
    expect(screen.getByText('set_qiyam_config')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Claude Code/i }));
    expect(
      screen.getByText(
        /claude mcp add --transport http iqama-engine https:\/\/api\.masjid\.example\.com\/api\/v1\/mcp/,
      ),
    ).toBeInTheDocument();
  });

  it('renders warning banner when MCP_SUPERADMIN_TOKEN is unconfigured', async () => {
    vi.mocked(fetchMcpSetup).mockResolvedValue({
      ...mockSetupReady,
      configured: false,
      tokenStatus: 'unconfigured',
    });

    render(<PlatformMcpPage />);

    await waitFor(() => {
      expect(screen.getByText('Token not configured')).toBeInTheDocument();
    });
  });

  it('renders error alert and supports retry when loading fails', async () => {
    vi.mocked(fetchMcpSetup)
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(mockSetupReady);
    const user = userEvent.setup();

    render(<PlatformMcpPage />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Network error');
    });

    await user.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => {
      expect(screen.getByText('How to use Claude with Iqama')).toBeInTheDocument();
    });
  });
});
