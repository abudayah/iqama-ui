import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PartnerMcpPage } from './PartnerMcpPage';
import {
  fetchMcpConnections,
  fetchPartnerMcpSetup,
  revokeMcpConnection,
  type PartnerMcpSetupInfo,
} from '../services/mcp-service';
import { setBaseUrl } from '../store/config-store';

vi.mock('../services/mcp-service', () => ({
  fetchPartnerMcpSetup: vi.fn(),
  fetchMcpConnections: vi.fn(),
  revokeMcpConnection: vi.fn(),
}));

const mockPartnerSetup: PartnerMcpSetupInfo = {
  endpointPath: '/api/v1/mcp',
  transport: 'streamable-http',
  authMethod: 'OAuth 2.1 (PKCE)',
  scope: 'mcp:partner',
  rateLimitPerMin: 60,
  masjid: {
    id: 7,
    slug: 'masjid-noor',
    name: 'Masjid Noor',
    timezone: 'America/Vancouver',
    status: 'ACTIVE',
  },
  readTools: [
    {
      name: 'get_schedule',
      access: 'read',
      description: 'Inspect computed Azan and Iqama times for Masjid Noor.',
    },
  ],
  writeTools: [
    {
      name: 'set_override',
      access: 'write',
      description: 'Add a temporary iqama override for Masjid Noor.',
    },
  ],
  prompts: [
    {
      name: 'this-weeks-schedule',
      title: "This Week's Schedule",
      description: 'Review Azan & Iqama times for this week.',
    },
  ],
  setupGuides: {
    connectorUrl: 'https://api.masjid.example.com/api/v1/mcp',
    claudeCodeCommand:
      'claude mcp add --transport http masjid-noor https://api.masjid.example.com/api/v1/mcp',
    claudeProjectName: 'Masjid Noor Schedule Assistant',
    claudeProjectSystemPrompt: 'Always format Masjid Noor schedules in 12-hour Markdown tables.',
  },
};

describe('PartnerMcpPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setBaseUrl('https://api.masjid.example.com');
    vi.mocked(fetchMcpConnections).mockResolvedValue({ connections: [] });
    vi.mocked(revokeMcpConnection).mockResolvedValue(undefined);
  });

  it('renders OAuth 2.1 connector URL, Claude Code command, project prompt, tools, and prompts', async () => {
    vi.mocked(fetchPartnerMcpSetup).mockResolvedValue(mockPartnerSetup);

    render(<PartnerMcpPage />);

    await waitFor(() => {
      expect(screen.getByText('https://api.masjid.example.com/api/v1/mcp')).toBeInTheDocument();
    });

    expect(screen.getByText(/claude mcp add --transport http masjid-noor/)).toBeInTheDocument();
    expect(screen.getByText(/Project name: Masjid Noor Schedule Assistant/)).toBeInTheDocument();
    expect(
      screen.getByText('Always format Masjid Noor schedules in 12-hour Markdown tables.'),
    ).toBeInTheDocument();
    expect(screen.getByText('/this-weeks-schedule')).toBeInTheDocument();
    expect(screen.getByText('get_schedule')).toBeInTheDocument();
    expect(screen.getByText('set_override')).toBeInTheDocument();
    expect(screen.queryByText('Masjid awaiting approval')).not.toBeInTheDocument();
  });

  it('shows info banner when masjid status is PENDING_APPROVAL', async () => {
    vi.mocked(fetchPartnerMcpSetup).mockResolvedValue({
      ...mockPartnerSetup,
      masjid: { ...mockPartnerSetup.masjid, status: 'PENDING_APPROVAL' },
    });

    render(<PartnerMcpPage />);

    expect(await screen.findByText('Masjid awaiting approval')).toBeInTheDocument();
    expect(
      screen.getByText(/configure draft prayer schedules while awaiting approval/i),
    ).toBeInTheDocument();
  });

  it('shows read-only note when writeTools is empty', async () => {
    vi.mocked(fetchPartnerMcpSetup).mockResolvedValue({
      ...mockPartnerSetup,
      writeTools: [],
    });

    render(<PartnerMcpPage />);

    expect(
      await screen.findByText('Your role has read-only MCP access (no write tools available).'),
    ).toBeInTheDocument();
  });

  it('renders connected MCP sessions and revokes one on click', async () => {
    vi.mocked(fetchPartnerMcpSetup).mockResolvedValue(mockPartnerSetup);
    vi.mocked(fetchMcpConnections)
      .mockResolvedValueOnce({
        connections: [
          {
            id: 42,
            clientId: 'claude_web_1',
            clientName: 'Claude.ai',
            scope: 'mcp:partner',
            createdAt: '2026-12-02T08:00:00.000Z',
            lastUsedAt: null,
            refreshExpiresAt: null,
          },
        ],
      })
      .mockResolvedValueOnce({ connections: [] });

    const user = userEvent.setup();
    render(<PartnerMcpPage />);

    expect(await screen.findByText('Claude.ai')).toBeInTheDocument();
    expect(screen.getByText('Last used: Never')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Disconnect / Revoke' }));

    await waitFor(() => {
      expect(revokeMcpConnection).toHaveBeenCalledWith(42);
    });
    expect(await screen.findByText('No active Claude MCP sessions connected.')).toBeInTheDocument();
  });
});
